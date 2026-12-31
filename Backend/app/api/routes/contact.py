from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.email import send_contact_alert
from ...core.limits import limit_forms
from ...database.session import get_db
from ...schemas.contact import ContactCreate, MessageOut
from ...services.contact_service import save_contact
from ...services.content_service import website_address

router = APIRouter()


@router.post(
    "/contact",
    response_model=MessageOut,
    status_code=status.HTTP_201_CREATED,
    summary="Save a message from any form",
    dependencies=[Depends(limit_forms)],
)
async def submit_contact(payload: ContactCreate, later: BackgroundTasks, db: AsyncSession = Depends(get_db)) -> MessageOut:
    try:
        saved = await save_contact(db, payload)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not save your message. Please try again.",
        ) from exc
    if saved.status != "spam":
        link = f"{await website_address(db)}/admin/messages/{saved.id}"
        later.add_task(send_contact_alert, saved.name, saved.email, saved.message, link)
    return MessageOut(success=True, message="Thank you. We have your message.")
