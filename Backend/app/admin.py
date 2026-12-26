"""
Gets you back in when nobody can sign in. Run it in the Backend folder:

    python -m app.admin reset-password someone@example.com
"""
import asyncio
import getpass
import sys

from sqlalchemy import delete, func, select

from .core.security import hash_password
from .database.database import AsyncSessionLocal, engine
from .database.models import AdminSession, AdminUser


async def reset_password(email: str) -> None:
    async with AsyncSessionLocal() as db:
        user = await db.scalar(select(AdminUser).where(func.lower(AdminUser.email) == email.lower()))
        if not user:
            sys.exit(f"There is no account for {email}.")
        password = getpass.getpass("New password (10 characters or more): ")
        if len(password) < 10 or password != getpass.getpass("Type it again: "):
            sys.exit("Nothing was changed. The passwords were too short or did not match.")
        user.password_hash, user.is_active = hash_password(password), True
        await db.execute(delete(AdminSession).where(AdminSession.user_id == user.id))
        await db.commit()
    await engine.dispose()
    print(f"Done. {user.name} can sign in with the new password.")


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] != "reset-password":
        sys.exit(__doc__)
    asyncio.run(reset_password(sys.argv[2]))
