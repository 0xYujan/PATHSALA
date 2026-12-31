from pydantic import BaseModel, EmailStr, Field


class SubscribeCreate(BaseModel):
    email: EmailStr
    # A hidden field that people never see. Programs that send spam fill it in.
    extra: str = Field("", max_length=5000)


class MessageOut(BaseModel):
    success: bool
    message: str
