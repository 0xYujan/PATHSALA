"""Messages from the forms, and newsletter subscribers."""
import csv
import io
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.config import settings
from ...database.models import ContactMessage, Subscriber
from ...database.session import get_db
from ...schemas.admin import Chosen, MessageChange, SubscriberChange, SubscriberCreate

router = APIRouter()
PAGE = 25


def like(q: str) -> str:
    return "%" + q.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"


def csv_file(name: str, head: list[str], rows) -> Response:
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(head)
    for row in rows:
        # A cell that starts with one of these runs as a formula in Excel.
        writer.writerow([f"'{c}" if isinstance(c, str) and c[:1] in ("=", "+", "-", "@", "\t", "\r") else c for c in row])
    return Response(
        "\ufeff" + out.getvalue(), media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{name}"', "Cache-Control": "no-store"},
    )


# ── Messages ─────────────────────────────────────────────────
def message_out(m: ContactMessage) -> dict:
    first, _, rest = m.message.partition("\n")
    has_subject = first.startswith("Subject: ")
    return {
        "id": m.id, "name": m.name, "email": m.email, "status": m.status, "notes": m.notes, "created_at": m.created_at,
        "subject": first.removeprefix("Subject: ") if has_subject else "Message", "body": (rest if has_subject else m.message).strip(),
    }


@router.get("/messages")
async def list_messages(
    show: Literal["inbox", "new", "read", "replied", "archived"] = "inbox", q: str = "", page: int = 1, db: AsyncSession = Depends(get_db),
) -> dict:
    where = [ContactMessage.status != "archived"] if show == "inbox" else [ContactMessage.status == show]
    if q.strip():
        where.append(or_(*(c.ilike(like(q)) for c in (ContactMessage.name, ContactMessage.email, ContactMessage.message))))
    total = await db.scalar(select(func.count()).select_from(ContactMessage).where(*where))
    found = await db.scalars(select(ContactMessage).where(*where).order_by(ContactMessage.id.desc()).offset((max(page, 1) - 1) * PAGE).limit(PAGE))
    counts = dict((await db.execute(select(ContactMessage.status, func.count()).group_by(ContactMessage.status))).all())
    return {"items": [message_out(m) for m in found], "total": total, "per_page": PAGE, "counts": counts, "email_alerts": settings.email_enabled}


@router.get("/messages.csv")
async def export_messages(db: AsyncSession = Depends(get_db)) -> Response:
    found = [message_out(m) for m in await db.scalars(select(ContactMessage).order_by(ContactMessage.id.desc()))]
    return csv_file(
        "messages.csv", ["Date", "Name", "Email", "Subject", "Message", "Status", "Notes"],
        ([m["created_at"].isoformat(timespec="minutes"), m["name"], m["email"], m["subject"], m["body"], m["status"], m["notes"]] for m in found),
    )


@router.post("/messages/chosen", status_code=status.HTTP_204_NO_CONTENT)
async def change_chosen(payload: Chosen, db: AsyncSession = Depends(get_db)) -> None:
    where = ContactMessage.id.in_(payload.ids)
    await db.execute(delete(ContactMessage).where(where) if payload.action == "delete" else update(ContactMessage).where(where).values(status=payload.action))
    await db.commit()


async def the_message(message_id: int, db: AsyncSession = Depends(get_db)) -> ContactMessage:
    message = await db.get(ContactMessage, message_id)
    if not message:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This message no longer exists.")
    return message


@router.get("/messages/{message_id}")
async def get_message(message: ContactMessage = Depends(the_message)) -> dict:
    return message_out(message)


@router.patch("/messages/{message_id}")
async def change_message(payload: MessageChange, message: ContactMessage = Depends(the_message), db: AsyncSession = Depends(get_db)) -> dict:
    if payload.status:
        message.status = payload.status
    if payload.notes is not None:
        message.notes = payload.notes.strip()
    await db.commit()
    return message_out(message)


@router.delete("/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_message(message: ContactMessage = Depends(the_message), db: AsyncSession = Depends(get_db)) -> None:
    await db.delete(message)
    await db.commit()


# ── Subscribers ──────────────────────────────────────────────
def subscriber_out(s: Subscriber) -> dict:
    return {"id": s.id, "email": s.email, "is_active": s.is_active, "subscribed_at": s.subscribed_at}


@router.get("/subscribers")
async def list_subscribers(active: Optional[bool] = None, q: str = "", page: int = 1, db: AsyncSession = Depends(get_db)) -> dict:
    where = [] if active is None else [Subscriber.is_active == active]
    if q.strip():
        where.append(Subscriber.email.ilike(like(q)))
    total = await db.scalar(select(func.count()).select_from(Subscriber).where(*where))
    found = await db.scalars(select(Subscriber).where(*where).order_by(Subscriber.id.desc()).offset((max(page, 1) - 1) * PAGE).limit(PAGE))
    active_count = await db.scalar(select(func.count()).select_from(Subscriber).where(Subscriber.is_active))
    return {"items": [subscriber_out(s) for s in found], "total": total, "per_page": PAGE, "active": active_count}


@router.get("/subscribers.csv")
async def export_subscribers(db: AsyncSession = Depends(get_db)) -> Response:
    found = await db.scalars(select(Subscriber).where(Subscriber.is_active).order_by(Subscriber.id))
    return csv_file("subscribers.csv", ["Email", "Subscribed"], ([s.email, s.subscribed_at.date().isoformat()] for s in found))


@router.post("/subscribers", status_code=status.HTTP_201_CREATED)
async def add_subscriber(payload: SubscriberCreate, db: AsyncSession = Depends(get_db)) -> dict:
    if await db.scalar(select(Subscriber).where(func.lower(Subscriber.email) == payload.email.lower())):
        raise HTTPException(status.HTTP_409_CONFLICT, "This address is already on the list.")
    subscriber = Subscriber(email=payload.email)
    db.add(subscriber)
    await db.commit()
    await db.refresh(subscriber)
    return subscriber_out(subscriber)


async def the_subscriber(subscriber_id: int, db: AsyncSession = Depends(get_db)) -> Subscriber:
    subscriber = await db.get(Subscriber, subscriber_id)
    if not subscriber:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This subscriber no longer exists.")
    return subscriber


@router.patch("/subscribers/{subscriber_id}")
async def change_subscriber(payload: SubscriberChange, subscriber: Subscriber = Depends(the_subscriber), db: AsyncSession = Depends(get_db)) -> dict:
    subscriber.is_active = payload.is_active
    await db.commit()
    return subscriber_out(subscriber)


@router.delete("/subscribers/{subscriber_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_subscriber(subscriber: Subscriber = Depends(the_subscriber), db: AsyncSession = Depends(get_db)) -> None:
    await db.delete(subscriber)
    await db.commit()
