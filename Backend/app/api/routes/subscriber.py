from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.limits import limit_forms
from ...database.session import get_db
from ...schemas.subscriber import SubscribeCreate, MessageOut
from ...services.subscriber_service import subscribe_email

router = APIRouter()


@router.post(
    "/subscribe",
    response_model=MessageOut,
    status_code=status.HTTP_201_CREATED,
    summary="Subscribe to newsletter",
    dependencies=[Depends(limit_forms)],
)
async def subscribe(
    payload: SubscribeCreate,
    db: AsyncSession = Depends(get_db),
) -> MessageOut:
    if payload.extra:
        return MessageOut(success=True, message="Subscribed.")
    try:
        result = await subscribe_email(db, payload.email)
        return MessageOut(**result)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not complete subscription. Please try again.",
        ) from exc
