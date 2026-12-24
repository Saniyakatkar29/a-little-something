from pydantic import BaseModel, field_validator
from typing import Optional, List, Literal
from datetime import datetime


class CreateCapsuleRequest(BaseModel):
    title: str = "A Letter to My Future Self"
    content: str
    attachment_urls: List[str] = []

    @field_validator("content")
    @classmethod
    def not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Capsule content must not be empty")
        if len(v) > 50000:
            raise ValueError("Content must be 50,000 characters or fewer")
        return v


class SealCapsuleRequest(BaseModel):
    password: str  # User provides password to derive encryption key

    @field_validator("password")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v:
            raise ValueError("Password is required to seal the capsule")
        return v


class OpenCapsuleRequest(BaseModel):
    password: str


class CapsuleStatusResponse(BaseModel):
    has_capsule: bool
    status: Optional[Literal["draft", "sealed", "opened"]] = None
    created_at: Optional[datetime] = None
    unlock_at: Optional[datetime] = None
    opened_at: Optional[datetime] = None
    is_unlocked: bool = False


class CapsuleContentResponse(BaseModel):
    capsule_id: str
    title: str
    content: str
    attachment_urls: List[str] = []
    created_at: datetime
    opened_at: Optional[datetime] = None
