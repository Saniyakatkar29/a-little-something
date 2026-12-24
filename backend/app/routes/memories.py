from fastapi import APIRouter, Depends
from app.schemas.memories import CreateMemoryRequest
from app.services import memory_service
from app.routes.deps import require_admin, get_current_user

router = APIRouter(prefix="/api/memories", tags=["memories"])


@router.get("")
async def list_memories(current_user=Depends(get_current_user)):
    return memory_service.list_all_memories()


@router.post("", status_code=201)
async def add_memory(body: CreateMemoryRequest, admin=Depends(require_admin)):
    return memory_service.add_memory(body)


@router.delete("/{memory_id}", status_code=204)
async def delete_memory(memory_id: str, admin=Depends(require_admin)):
    memory_service.delete_memory(memory_id)


@router.post("/upload")
async def get_memory_upload_signature(admin=Depends(require_admin)):
    from app.services.upload_service import generate_upload_signature
    return generate_upload_signature("memories", "memory")
