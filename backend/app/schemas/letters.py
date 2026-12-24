from pydantic import BaseModel, field_validator
from typing import Optional, List, Literal
from datetime import datetime


class CreateLetterRequest(BaseModel):
    recipient_id: str
    title: str
    content: str = ""
    attachments: List[str] = []

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Title must not be empty")
        if len(v) > 200:
            raise ValueError("Title must be 200 characters or fewer")
        return v

    @field_validator("recipient_id")
    @classmethod
    def validate_recipient(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Recipient must be specified")
        return v


class UpdateLetterRequest(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    attachments: Optional[List[str]] = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if not v:
                raise ValueError("Title must not be empty")
        return v


class ScheduleLetterRequest(BaseModel):
    scheduled_at: datetime  # Expected as UTC ISO string from frontend


class LetterResponse(BaseModel):
    letter_id: str
    recipient_id: str
    recipient_name: Optional[str] = None
    title: str
    content: Optional[str] = None  # Hidden before release for recipient
    attachments: List[str] = []
    status: Literal["draft", "scheduled", "released", "cancelled"]
    created_at: datetime
    updated_at: datetime
    scheduled_at: Optional[datetime] = None
    released_at: Optional[datetime] = None
    version: int = 1


class LetterStatsResponse(BaseModel):
    letter_id: str
    recipient_name: str
    title: str
    released_at: Optional[datetime]
    first_opened_at: Optional[datetime] = None
    last_opened_at: Optional[datetime] = None
    read_count: int = 0
    reaction: Optional[str] = None
    is_favourite: bool = False


class ReactionRequest(BaseModel):
    reaction: str

    @field_validator("reaction")
    @classmethod
    def valid_reaction(cls, v: str) -> str:
        if v not in ("\u2764\ufe0f", "\U0001f97a", "\U0001f602"):
            raise ValueError("Reaction must be one of the allowed emoji")
        return v


class RecipientLetterResponse(BaseModel):
    letter_id: str
    title: str
    content: Optional[str] = None  # None if not yet released
    attachments: List[str] = []
    status: Literal["draft", "scheduled", "released", "cancelled"]
    released_at: Optional[datetime] = None
    scheduled_at: Optional[datetime] = None
    is_released: bool = False
    is_favourite: bool = False
    reaction: Optional[str] = None
    read_count: int = 0
    first_opened_at: Optional[datetime] = None
