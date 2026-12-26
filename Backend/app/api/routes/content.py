import hashlib
import json

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from ...database.session import get_db
from ...services.content_service import website_content

router = APIRouter()


@router.get("/content", summary="All text, lists and settings that the website shows")
async def content(request: Request, db: AsyncSession = Depends(get_db)) -> Response:
    body = json.dumps(await website_content(db), ensure_ascii=False, separators=(",", ":")).encode()
    # The browser keeps a copy and asks each time whether it is still current.
    headers = {"ETag": f'W/"{hashlib.sha256(body).hexdigest()[:32]}"', "Cache-Control": "no-cache"}
    if request.headers.get("if-none-match") == headers["ETag"]:
        return Response(status_code=304, headers=headers)
    return Response(body, media_type="application/json", headers=headers)
