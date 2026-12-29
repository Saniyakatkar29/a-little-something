from pydantic import BaseModel, field_validator
from typing import Optional, List, Literal, Any
from datetime import datetime


class CreateLetterRequest(BaseModel):
    recipient_id: str
    title: str
    content: str = ""
    attachments: List[Any] = []  # [{url, caption, type}] or plain strings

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
    attachments: Optional[List[Any]] = None  # [{url, caption, type}]

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if not v:
                raise ValueError("Title must not be empty")
        return v


class ScheduleLetterRequest(BaseModel):
    scheduled_at: datetime


class LetterResponse(BaseModel):
    letter_id: str
    recipient_id: str
    recipient_name: Optional[str] = None
    title: str
    content: Optional[str] = None
    attachments: List[Any] = []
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
        allowed_special = {0x200D, 0x20E3, 0xFE0E, 0xFE0F}
        emoji_bases = (
            (0x1F000, 0x1FAFF),
            (0x2600, 0x27BF),
            (0x2300, 0x23FF),
            (0x2B00, 0x2BFF),
        )

        def is_base(char: str) -> bool:
            codepoint = ord(char)
            return (
                any(start <= codepoint <= end for start, end in emoji_bases)
                or codepoint in {0x00A9, 0x00AE, 0x203C, 0x2049, 0x2122, 0x2139, 0x3030, 0x303D, 0x3297, 0x3299}
                or char in "#*0123456789"
            )

        if (
            not v
            or len(v) > 32
            or not any(is_base(char) for char in v)
            or any(
                not is_base(char)
                and ord(char) not in allowed_special
                and not 0x1F3FB <= ord(char) <= 0x1F3FF
                and not 0xE0020 <= ord(char) <= 0xE007F
                for char in v
            )
        ):
            raise ValueError("Reaction must contain emoji only")
        return v


class RecipientLetterResponse(BaseModel):
    letter_id: str
    title: str
    content: Optional[str] = None
    attachments: List[Any] = []
    status: Literal["draft", "scheduled", "released", "cancelled"]
    released_at: Optional[datetime] = None
    scheduled_at: Optional[datetime] = None
    is_released: bool = False
    is_favourite: bool = False
    reaction: Optional[str] = None
    read_count: int = 0
    first_opened_at: Optional[datetime] = None
