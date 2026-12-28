from pydantic import BaseModel
from typing import Optional, List, Literal
from datetime import datetime


class CreateMemoryRequest(BaseModel):
    image_url: str
    caption: Optional[str] = None
    media_type: Literal["image", "video"] = "image"


class MemoryResponse(BaseModel):
    memory_id: str
    image_url: str
    caption: Optional[str] = None
    media_type: str = "image"
    created_at: datetime


class MemoryLaneResponse(BaseModel):
    recipient_id: str
    recipient_name: str
    items: List[MemoryResponse]
