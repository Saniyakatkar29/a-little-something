from fastapi import APIRouter, Depends
from app.schemas.capsules import CreateCapsuleRequest, SealCapsuleRequest, OpenCapsuleRequest
from app.services import capsule_service
from app.routes.deps import require_recipient, require_admin

router = APIRouter(prefix="/api/capsule", tags=["time-capsule"])


@router.post("")
async def create_capsule(body: CreateCapsuleRequest, recipient=Depends(require_recipient)):
    return capsule_service.create_or_update_capsule(recipient["user_id"], body)


@router.get("/status")
async def capsule_status(recipient=Depends(require_recipient)):
    return capsule_service.get_capsule_status(recipient["user_id"])


@router.post("/seal")
async def seal_capsule(body: SealCapsuleRequest, recipient=Depends(require_recipient)):
    return capsule_service.seal_capsule(recipient["user_id"], body)


@router.post("/open")
async def open_capsule(body: OpenCapsuleRequest, recipient=Depends(require_recipient)):
    return capsule_service.open_capsule(recipient["user_id"], body)


@router.post("/upload")
async def get_capsule_upload_signature(recipient=Depends(require_recipient)):
    from app.services.upload_service import generate_upload_signature
    return generate_upload_signature("capsules", f"capsule_{recipient['user_id']}")


# ── Admin routes for "letter to Saniya" capsules ─────────────────────────────

@router.get("/admin/saniya-letters")
async def list_saniya_capsules(admin=Depends(require_admin)):
    return capsule_service.list_saniya_capsules_for_admin()


@router.post("/admin/saniya-letters/{capsule_id}/open")
async def admin_open_capsule(capsule_id: str, admin=Depends(require_admin)):
    return capsule_service.admin_open_saniya_capsule(capsule_id)
