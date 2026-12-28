from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime


class SendMessageRequest(BaseModel):
    content: str

    @field_validator("content")
    @classmethod
    def not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Message must not be empty")
        if len(v) > 5000:
            raise ValueError("Message must be 5000 characters or fewer")
        return v


class MessageResponse(BaseModel):
    message_id: str
    sender_id: str
    sender_name: str
    content: str
    created_at: datetime
    read_at: Optional[datetime] = None
    is_own: bool = False
    message_type: str = "message"


class ConversationResponse(BaseModel):
    conversation_id: str
    recipient_id: str
    recipient_name: str
    messages: list[MessageResponse]
    unread_count: int = 0


class ConversationSummary(BaseModel):
    conversation_id: str
    recipient_id: str
    recipient_name: str
    last_message: Optional[str] = None
    last_message_at: Optional[datetime] = None
    unread_count: int = 0
