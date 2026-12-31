from pydantic import BaseModel, EmailStr, Field, field_validator


class ContactCreate(BaseModel):
    """Extra answers from a form are lines at the top of `message`."""
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    message: str = Field(..., min_length=5, max_length=5000)
    # A hidden field that people never see. Programs that send spam fill it in.
    extra: str = Field("", max_length=5000)

    @field_validator("name")
    @classmethod
    def one_line(cls, v: str) -> str:
        return " ".join(v.split())

    @field_validator("name", "message", mode="before")
    @classmethod
    def strip_whitespace(cls, v: str) -> str:
        return v.strip() if isinstance(v, str) else v


class MessageOut(BaseModel):
    success: bool
    message: str
