"""Passwords and sign-in sessions for the admin panel."""
import hashlib
import hmac
import secrets
import time
from collections import defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import Cookie, Depends, Header, HTTPException, Request, Response, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database.models import AdminSession, AdminUser
from ..database.session import get_db
from .config import settings

COOKIE = "pathshala_admin"
SESSION_LENGTH = timedelta(days=7)
SCRYPT = {"n": 2**14, "r": 8, "p": 5}


# ── Passwords ────────────────────────────────────────────────
def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    return f"scrypt${salt.hex()}${hashlib.scrypt(password.encode(), salt=salt, **SCRYPT).hex()}"


def check_password(password: str, stored: str) -> bool:
    _, salt, expected = stored.split("$")
    found = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), **SCRYPT)
    return hmac.compare_digest(found.hex(), expected)


# Checked when the email is unknown, so that both cases take the same time.
UNKNOWN_USER_HASH = hash_password(secrets.token_hex(16))


# ── Sign-in attempts ─────────────────────────────────────────
class AttemptLimit:
    """Allows a few wrong passwords, then makes the visitor wait. Kept in memory."""

    def __init__(self, limit: int, window: int):
        self.limit, self.window = limit, window
        self.failures: dict[str, list[float]] = defaultdict(list)

    def blocked(self, key: str) -> bool:
        recent = [t for t in self.failures.get(key, []) if t > time.monotonic() - self.window]
        if recent:
            self.failures[key] = recent
        else:
            self.failures.pop(key, None)
        return len(recent) >= self.limit

    def fail(self, key: str) -> None:
        self.failures[key].append(time.monotonic())

    def clear(self, key: str) -> None:
        self.failures.pop(key, None)


by_account = AttemptLimit(limit=8, window=15 * 60)
by_address = AttemptLimit(limit=30, window=15 * 60)


# ── Sessions ─────────────────────────────────────────────────
def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


async def start_session(db: AsyncSession, response: Response, user: AdminUser) -> None:
    now = datetime.now(timezone.utc)
    await db.execute(delete(AdminSession).where(AdminSession.expires_at < now))
    token = secrets.token_urlsafe(32)
    db.add(AdminSession(token_hash=token_hash(token), user_id=user.id, expires_at=now + SESSION_LENGTH))
    user.last_login_at = now
    await db.commit()
    response.set_cookie(
        COOKIE, token, max_age=int(SESSION_LENGTH.total_seconds()), path="/admin",
        httponly=True, secure=settings.cookie_secure, samesite=settings.COOKIE_SAMESITE,
    )


async def end_session(db: AsyncSession, response: Response, token: str | None) -> None:
    if token:
        await db.execute(delete(AdminSession).where(AdminSession.token_hash == token_hash(token)))
        await db.commit()
    response.delete_cookie(COOKIE, path="/admin", secure=settings.cookie_secure, samesite=settings.COOKIE_SAMESITE)


async def from_admin_panel(request: Request, x_admin: str | None = Header(default=None)) -> None:
    """
    Another website can make a visitor's browser send a request, but it cannot
    add this header, because CORS only allows the addresses in CORS_ORIGINS.
    """
    if request.method not in ("GET", "HEAD") and x_admin != "1":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This request did not come from the admin panel.")


async def current_admin(
    token: str | None = Cookie(default=None, alias=COOKIE), db: AsyncSession = Depends(get_db),
) -> AdminUser:
    user = None
    if token:
        user = await db.scalar(
            select(AdminUser).join(AdminSession, AdminSession.user_id == AdminUser.id).where(
                AdminSession.token_hash == token_hash(token),
                AdminSession.expires_at > datetime.now(timezone.utc),
                AdminUser.is_active,
            )
        )
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sign in to continue.")
    return user


async def current_owner(user: AdminUser = Depends(current_admin)) -> AdminUser:
    if user.role != "owner":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only an owner can do this.")
    return user
