from pydantic import BaseModel, field_validator
from typing import Optional, List, Literal
from datetime import datetime


class CreateCapsuleRequest(BaseModel):
    capsule_id: Optional[str] = None
    title: str = "A Letter to My Future Self"
    content: str
    attachment_urls: List[str] = []
    capsule_type: Literal["self", "saniya"] = "self"  # "self" = private, "saniya" = Saniya can read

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
    capsule_id: Optional[str] = None
    password: str
    capsule_type: Literal["self", "saniya"] = "self"

    @field_validator("password")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v:
            raise ValueError("Password is required to seal the capsule")
        return v


class OpenCapsuleRequest(BaseModel):
    capsule_id: Optional[str] = None
    password: str


class CapsuleSummary(BaseModel):
    capsule_id: str
    title: str
    content_draft: Optional[str] = None
    attachment_urls: List[str] = []
    status: Literal["draft", "sealed", "opened"]
    created_at: datetime
    unlock_at: Optional[datetime] = None
    opened_at: Optional[datetime] = None
    is_unlocked: bool = False


class CapsuleStatusResponse(BaseModel):
    has_capsule: bool
    has_saniya_capsule: bool = False
    capsule_id: Optional[str] = None
    title: Optional[str] = None
    content_draft: Optional[str] = None
    attachment_urls: List[str] = []
    capsules: List[CapsuleSummary] = []
    status: Optional[Literal["draft", "sealed", "opened"]] = None
    saniya_capsule_status: Optional[Literal["draft", "sealed", "opened"]] = None
    created_at: Optional[datetime] = None
    unlock_at: Optional[datetime] = None
    opened_at: Optional[datetime] = None
    is_unlocked: bool = False
    saniya_capsule_id: Optional[str] = None


class CapsuleContentResponse(BaseModel):
    capsule_id: str
    title: str
    content: str
    attachment_urls: List[str] = []
    created_at: datetime
    opened_at: Optional[datetime] = None
    capsule_type: str = "self"


class AdminCapsuleSummary(BaseModel):
    capsule_id: str
    recipient_name: str
    title: str
    created_at: datetime
    unlock_at: datetime
    status: str
    opened_at: Optional[datetime] = None
