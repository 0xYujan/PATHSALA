"""Pictures and PDFs."""
import secrets

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.config import settings
from ...core.security import current_admin
from ...database.models import AdminUser, MediaFile
from ...database.session import get_db
from ...services.content_service import every_value

router = APIRouter()

MB = 1024 * 1024
MAX_SIZE = {"image": 8 * MB, "pdf": 25 * MB}


def file_type(start: bytes) -> tuple[str, str] | None:
    """Goes by what the file contains, because a name can say anything. SVG is left out: it can carry scripts."""
    if start.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image", "png"
    if start.startswith(b"\xff\xd8\xff"):
        return "image", "jpg"
    if start[:4] == b"RIFF" and start[8:12] == b"WEBP":
        return "image", "webp"
    if start[:6] in (b"GIF87a", b"GIF89a"):
        return "image", "gif"
    if start[4:12] in (b"ftypavif", b"ftypavis"):
        return "image", "avif"
    if start.startswith(b"%PDF-"):
        return "pdf", "pdf"
    return None


async def places(db: AsyncSession) -> dict[str, set[str]]:
    """Where each uploaded file is used."""
    found: dict[str, set[str]] = {}
    async for _, label, f, box, key in every_value(db):
        if f["type"] in ("image", "file") and box[key]:
            found.setdefault(box[key]["src"], set()).add(label)
        elif f["type"] == "markdown":
            for part in (box[key] or "").split("](")[1:]:
                found.setdefault(part.split(")")[0], set()).add(label)
    return found


def media_out(m: MediaFile, used: dict[str, set[str]]) -> dict:
    src = f"/media/{m.stored_name}"
    return {"id": m.id, "name": m.name, "src": src, "kind": m.kind, "size": m.size, "created_at": m.created_at, "created_by": m.created_by, "used_in": sorted(used.get(src, ()))}


@router.get("/media")
async def list_media(db: AsyncSession = Depends(get_db)) -> list[dict]:
    used = await places(db)
    return [media_out(m, used) for m in await db.scalars(select(MediaFile).order_by(MediaFile.id.desc()))]


@router.post("/media", status_code=status.HTTP_201_CREATED, summary="Upload a file as the request body")
async def upload(request: Request, name: str, admin: AdminUser = Depends(current_admin), db: AsyncSession = Depends(get_db)) -> dict:
    body = bytearray()
    kind = extension = None
    async for chunk in request.stream():
        body += chunk
        if kind is None and len(body) >= 12:
            found = file_type(bytes(body[:12]))
            if not found:
                raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Upload a JPG, PNG, WebP, AVIF or GIF picture, or a PDF.")
            kind, extension = found
        if len(body) > MAX_SIZE[kind or "pdf"]:
            raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, f"This file is too big. The limit is {MAX_SIZE[kind or 'pdf'] // MB} MB.")
    if kind is None:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "This file is empty or damaged.")
    stored = f"{secrets.token_hex(12)}.{extension}"
    await run_in_threadpool((settings.MEDIA_DIR / stored).write_bytes, bytes(body))
    media = MediaFile(name=name.strip()[:200] or stored, stored_name=stored, kind=kind, size=len(body), created_by=admin.name)
    db.add(media)
    await db.commit()
    await db.refresh(media)
    return media_out(media, {})


@router.delete("/media/{media_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_media(media_id: int, db: AsyncSession = Depends(get_db)) -> None:
    media = await db.get(MediaFile, media_id)
    if not media:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This file no longer exists.")
    if used := (await places(db)).get(f"/media/{media.stored_name}"):
        raise HTTPException(status.HTTP_409_CONFLICT, f"This file is used by {', '.join(sorted(used))}. Remove it there first.")
    await db.delete(media)
    await db.commit()
    (settings.MEDIA_DIR / media.stored_name).unlink(missing_ok=True)
