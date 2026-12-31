from datetime import datetime
from typing import Any, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base


def created() -> Mapped[datetime]:
    return mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class ContactMessage(Base):
    """Every form on the website. Extra answers arrive as lines at the top of the message."""
    __tablename__ = "contact_messages"

    id:         Mapped[int]      = mapped_column(Integer, primary_key=True, index=True)
    name:       Mapped[str]      = mapped_column(String(120), nullable=False)
    email:      Mapped[str]      = mapped_column(String(254), nullable=False, index=True)
    message:    Mapped[str]      = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = created()
    # new, read, replied, archived or spam
    status:     Mapped[str]      = mapped_column(String(20), server_default="new", nullable=False)
    notes:      Mapped[str]      = mapped_column(Text, server_default="", nullable=False)


class Subscriber(Base):
    """Newsletter subscribers from the form in the footer."""
    __tablename__ = "subscribers"

    id:            Mapped[int]      = mapped_column(Integer, primary_key=True, index=True)
    email:         Mapped[str]      = mapped_column(String(254), nullable=False, unique=True, index=True)
    is_active:     Mapped[bool]     = mapped_column(Boolean, default=True, nullable=False)
    subscribed_at: Mapped[datetime] = created()


class AdminUser(Base):
    __tablename__ = "admin_users"

    id:            Mapped[int]      = mapped_column(Integer, primary_key=True)
    name:          Mapped[str]      = mapped_column(String(120), nullable=False)
    email:         Mapped[str]      = mapped_column(String(254), nullable=False, unique=True)
    password_hash: Mapped[str]      = mapped_column(String(255), nullable=False)
    # owner: everything. editor: everything except admin accounts.
    role:          Mapped[str]      = mapped_column(String(20), nullable=False)
    is_active:     Mapped[bool]     = mapped_column(Boolean, server_default="true", nullable=False)
    created_at:    Mapped[datetime] = created()
    last_login_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))


class AdminSession(Base):
    """One signed-in browser. Only a hash of the cookie is stored."""
    __tablename__ = "admin_sessions"

    token_hash: Mapped[str]      = mapped_column(String(64), primary_key=True)
    user_id:    Mapped[int]      = mapped_column(ForeignKey("admin_users.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = created()
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class ContentPage(Base):
    """The text of one page or one group of settings. See content/schema.py, PAGES."""
    __tablename__ = "content_pages"

    key:        Mapped[str]            = mapped_column(String(60), primary_key=True)
    data:       Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    version:    Mapped[int]            = mapped_column(Integer, server_default="1", nullable=False)
    updated_at: Mapped[datetime]       = created()
    updated_by: Mapped[Optional[str]]  = mapped_column(String(120))


class ContentItem(Base):
    """One item of a list, such as a service or an article. See content/schema.py, COLLECTIONS."""
    __tablename__ = "content_items"
    __table_args__ = (UniqueConstraint("collection", "slug"),)

    id:         Mapped[int]            = mapped_column(Integer, primary_key=True)
    collection: Mapped[str]            = mapped_column(String(60), nullable=False, index=True)
    slug:       Mapped[Optional[str]]  = mapped_column(String(120))
    data:       Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    position:   Mapped[int]            = mapped_column(Integer, server_default="0", nullable=False)
    published:  Mapped[bool]           = mapped_column(Boolean, server_default="true", nullable=False)
    version:    Mapped[int]            = mapped_column(Integer, server_default="1", nullable=False)
    created_at: Mapped[datetime]       = created()
    updated_at: Mapped[datetime]       = created()
    updated_by: Mapped[Optional[str]]  = mapped_column(String(120))


class ContentRevision(Base):
    """What a page or item said before a save. `target` is "page:home" or "item:12"."""
    __tablename__ = "content_revisions"

    id:       Mapped[int]            = mapped_column(Integer, primary_key=True)
    target:   Mapped[str]            = mapped_column(String(80), nullable=False, index=True)
    data:     Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    saved_at: Mapped[datetime]       = mapped_column(DateTime(timezone=True), nullable=False)
    saved_by: Mapped[Optional[str]]  = mapped_column(String(120))


class ContentSeed(Base):
    """Lists that have received their first items, so that deleted items do not come back."""
    __tablename__ = "content_seeds"

    collection: Mapped[str] = mapped_column(String(60), primary_key=True)


class MediaFile(Base):
    __tablename__ = "media_files"

    id:          Mapped[int]           = mapped_column(Integer, primary_key=True)
    name:        Mapped[str]           = mapped_column(String(200), nullable=False)
    stored_name: Mapped[str]           = mapped_column(String(80), nullable=False, unique=True)
    kind:        Mapped[str]           = mapped_column(String(10), nullable=False)
    size:        Mapped[int]           = mapped_column(Integer, nullable=False)
    created_at:  Mapped[datetime]      = created()
    created_by:  Mapped[Optional[str]] = mapped_column(String(120))
