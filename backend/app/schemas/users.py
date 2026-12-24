from pydantic import BaseModel, field_validator
from typing import Optional, Literal
from datetime import datetime


class CreateUserRequest(BaseModel):
    display_name: str

    @field_validator("display_name")
    @classmethod
    def not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Display name must not be empty")
        if len(v) > 60:
            raise ValueError("Display name must be 60 characters or fewer")
        return v


class CreateUserResponse(BaseModel):
    user_id: str
    display_name: str
    username: str
    temp_password: str  # Shown only once at creation


class UpdateUserRequest(BaseModel):
    display_name: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None

    @field_validator("display_name")
    @classmethod
    def validate_name(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if not v:
                raise ValueError("Display name must not be empty")
        return v

    @field_validator("username")
    @classmethod
    def validate_username(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip().lower()
            if not v:
                raise ValueError("Username must not be empty")
            if len(v) > 30:
                raise ValueError("Username must be 30 characters or fewer")
        return v


class UserResponse(BaseModel):
    user_id: str
    display_name: str
    username: str
    email: Optional[str] = None
    role: Literal["admin", "recipient"]
    is_active: bool
    must_change_password: bool
    created_at: datetime
    letter_status: Optional[str] = None  # injected by service


class ResetPasswordResponse(BaseModel):
    temp_password: str
    warning: str = (
        "If this user has sealed a Time Capsule, resetting their password "
        "will make it permanently unreadable. Please inform them."
    )
