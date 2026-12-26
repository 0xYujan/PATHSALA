from pydantic import BaseModel, EmailStr


class SubscribeCreate(BaseModel):
    email: EmailStr


class MessageOut(BaseModel):
    success: bool
    message: str
