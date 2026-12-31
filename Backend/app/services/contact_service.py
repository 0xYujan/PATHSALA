from sqlalchemy.ext.asyncio import AsyncSession
from ..database.models import ContactMessage
from ..schemas.contact import ContactCreate


async def save_contact(db: AsyncSession, payload: ContactCreate) -> ContactMessage:
    """
    Persists a contact form submission to the database.
    Raises on DB error so the route can return 500.
    """
    record = ContactMessage(
        name=payload.name,
        email=payload.email,
        message=payload.message,
        status="spam" if payload.extra else "new",
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record
