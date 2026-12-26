"""Signing in, first-time setup and admin accounts."""
import hmac

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import delete, func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.config import settings
from ...core.security import (
    COOKIE, UNKNOWN_USER_HASH, by_account, by_address, check_password, current_admin, current_owner,
    end_session, hash_password, start_session, token_hash,
)
from ...database.models import AdminSession, AdminUser
from ...database.session import get_db
from ...schemas.admin import FirstAdmin, NewUser, PasswordChange, SignIn, UserChange, UserOut

router = APIRouter()


async def has_admin(db: AsyncSession) -> bool:
    return bool(await db.scalar(select(func.count()).select_from(AdminUser)))


async def find(db: AsyncSession, email: str) -> AdminUser | None:
    return await db.scalar(select(AdminUser).where(func.lower(AdminUser.email) == email.lower()))


# ── First account ────────────────────────────────────────────
@router.get("/setup", summary="Whether the first account still has to be created")
async def setup_state(db: AsyncSession = Depends(get_db)) -> dict:
    needed = not await has_admin(db)
    return {"needed": needed, "needs_code": needed and not settings.is_development}


@router.post("/setup", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def setup(payload: FirstAdmin, request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    if not settings.is_development:
        address = request.client.host if request.client else "unknown"
        if by_address.blocked(address):
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many attempts. Wait 15 minutes, then try again.")
        if not settings.SETUP_CODE or not hmac.compare_digest(payload.code.encode(), settings.SETUP_CODE.encode()):
            by_address.fail(address)
            raise HTTPException(status.HTTP_403_FORBIDDEN, "That is not the setup code. It is SETUP_CODE in the backend settings.")
    hashed = await run_in_threadpool(hash_password, payload.password)
    await db.execute(text("SELECT pg_advisory_xact_lock(7262)"))
    if await has_admin(db):
        raise HTTPException(status.HTTP_409_CONFLICT, "The first account already exists. Sign in instead.")
    user = AdminUser(name=payload.name, email=payload.email, password_hash=hashed, role="owner")
    db.add(user)
    await db.flush()
    await start_session(db, response, user)
    await db.refresh(user)
    return user


# ── Signing in and out ───────────────────────────────────────
@router.post("/login", response_model=UserOut)
async def login(payload: SignIn, request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    account, address = payload.email.lower(), request.client.host if request.client else "unknown"
    if by_account.blocked(account) or by_address.blocked(address):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many wrong passwords. Wait 15 minutes, then try again.")
    user = await find(db, payload.email)
    correct = await run_in_threadpool(check_password, payload.password, user.password_hash if user else UNKNOWN_USER_HASH)
    if not user or not correct or not user.is_active:
        by_account.fail(account)
        by_address.fail(address)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "That email and password do not match an account.")
    by_account.clear(account)
    await start_session(db, response, user)
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response, db: AsyncSession = Depends(get_db), token: str | None = Cookie(default=None, alias=COOKIE)):
    await end_session(db, response, token)


@router.get("/me", response_model=UserOut)
async def me(user: AdminUser = Depends(current_admin)):
    return user


@router.post("/password", status_code=status.HTTP_204_NO_CONTENT)
async def change_password(
    payload: PasswordChange, user: AdminUser = Depends(current_admin), db: AsyncSession = Depends(get_db),
    token: str | None = Cookie(default=None, alias=COOKIE),
):
    if by_account.blocked(user.email.lower()):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many wrong passwords. Wait 15 minutes, then try again.")
    if not await run_in_threadpool(check_password, payload.current, user.password_hash):
        by_account.fail(user.email.lower())
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Your current password is not correct.")
    user.password_hash = await run_in_threadpool(hash_password, payload.password)
    # Signs out every other browser.
    await db.execute(delete(AdminSession).where(AdminSession.user_id == user.id, AdminSession.token_hash != token_hash(token)))
    await db.commit()


# ── Accounts, for owners ─────────────────────────────────────
@router.get("/users", response_model=list[UserOut])
async def list_users(_: AdminUser = Depends(current_owner), db: AsyncSession = Depends(get_db)):
    return list(await db.scalars(select(AdminUser).order_by(AdminUser.id)))


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def add_user(payload: NewUser, _: AdminUser = Depends(current_owner), db: AsyncSession = Depends(get_db)):
    if await find(db, payload.email):
        raise HTTPException(status.HTTP_409_CONFLICT, "There is already an account with this email.")
    hashed = await run_in_threadpool(hash_password, payload.password)
    user = AdminUser(name=payload.name, email=payload.email, password_hash=hashed, role=payload.role)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def other_user(user_id: int, owner: AdminUser, db: AsyncSession) -> AdminUser:
    """Owners cannot change their own role or access, so there is always at least one owner."""
    user = await db.get(AdminUser, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This account no longer exists.")
    if user.id == owner.id:
        raise HTTPException(status.HTTP_409_CONFLICT, "You cannot change your own access. Ask another owner.")
    return user


@router.patch("/users/{user_id}", response_model=UserOut)
async def change_user(user_id: int, payload: UserChange, owner: AdminUser = Depends(current_owner), db: AsyncSession = Depends(get_db)):
    user = await other_user(user_id, owner, db)
    if payload.name:
        user.name = payload.name.strip()
    if payload.role:
        user.role = payload.role
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.password:
        user.password_hash = await run_in_threadpool(hash_password, payload.password)
    if payload.password or payload.is_active is False:
        await db.execute(delete(AdminSession).where(AdminSession.user_id == user.id))
    await db.commit()
    return user


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(user_id: int, owner: AdminUser = Depends(current_owner), db: AsyncSession = Depends(get_db)):
    await db.delete(await other_user(user_id, owner, db))
    await db.commit()
