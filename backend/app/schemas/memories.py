from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class CreateMemoryRequest(BaseModel):
    caption: Optional[str] = None
    image_url: str
    strip_id: Optional[str] = None  # group photos into strips


class MemoryResponse(BaseModel):
    memory_id: str
    image_url: str
    caption: Optional[str] = None
    strip_id: Optional[str] = None
    created_at: datetime


class MemoryStripResponse(BaseModel):
    strip_id: str
    photos: List[MemoryResponse]
    created_at: datetime
