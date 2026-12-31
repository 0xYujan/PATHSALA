from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

Password = Field(..., min_length=10, max_length=200)


class SignIn(BaseModel):
    email: EmailStr
    password: str = Field(..., max_length=200)


class NewAdmin(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Password

    @field_validator("name", mode="before")
    @classmethod
    def strip(cls, v):
        return v.strip() if isinstance(v, str) else v


class FirstAdmin(NewAdmin):
    code: str = ""


class NewUser(NewAdmin):
    role: Literal["owner", "editor"] = "editor"


class UserChange(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    role: Optional[Literal["owner", "editor"]] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(None, min_length=10, max_length=200)


class PasswordChange(BaseModel):
    current: str = Field(..., max_length=200)
    password: str = Password


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    last_login_at: Optional[datetime]

    model_config = {"from_attributes": True}


class PageSave(BaseModel):
    data: dict[str, Any]
    version: int


class ItemCreate(BaseModel):
    slug: Optional[str] = Field(None, max_length=120)
    data: dict[str, Any]
    published: bool = True


class ItemSave(ItemCreate):
    version: int


class Order(BaseModel):
    ids: list[int]


class MessageChange(BaseModel):
    status: Optional[Literal["new", "read", "replied", "archived", "spam"]] = None
    notes: Optional[str] = Field(None, max_length=5000)


class Chosen(BaseModel):
    ids: list[int] = Field(..., min_length=1, max_length=500)
    action: Literal["read", "archived", "spam", "delete"]


class SubscriberCreate(BaseModel):
    email: EmailStr


class SubscriberChange(BaseModel):
    is_active: bool
