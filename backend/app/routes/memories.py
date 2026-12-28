from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.schemas.memories import CreateMemoryRequest
from app.services import memory_service
from app.routes.deps import require_admin, require_recipient, get_current_user

router = APIRouter(prefix="/api/memories", tags=["memories"])


# ── Recipient endpoints ───────────────────────────────────────────────────────

@router.get("/my")
async def get_my_lane(recipient=Depends(require_recipient)):
    """Get the authenticated friend's own private memory lane."""
    return memory_service.get_my_memory_lane(recipient["user_id"])


# ── Admin endpoints ───────────────────────────────────────────────────────────

@router.get("/admin/summary")
async def list_lanes(admin=Depends(require_admin)):
    """List all recipients with memory counts."""
    return memory_service.list_all_lanes_summary()


@router.get("/admin/{recipient_id}")
async def get_lane(recipient_id: str, admin=Depends(require_admin)):
    """Get a specific recipient's memory lane."""
    return memory_service.get_recipient_memory_lane(recipient_id)


@router.post("/admin/{recipient_id}", status_code=201)
async def add_memory(recipient_id: str, body: CreateMemoryRequest, admin=Depends(require_admin)):
    """Add a photo or video to a recipient's private memory lane."""
    return memory_service.add_memory(recipient_id, body)


@router.delete("/admin/{recipient_id}/{memory_id}", status_code=204)
async def delete_memory(recipient_id: str, memory_id: str, admin=Depends(require_admin)):
    memory_service.delete_memory(memory_id, recipient_id)


@router.post("/admin/upload/{recipient_id}")
async def get_upload_signature(recipient_id: str, media_type: str = "image", admin=Depends(require_admin)):
    from app.services.upload_service import generate_upload_signature
    folder = f"memories/{recipient_id}"
    return generate_upload_signature(folder, "memory", media_type)
