from datetime import datetime, timezone, timedelta
from bson import ObjectId
from app import database as db
from app.utils.crypto import encrypt_capsule, decrypt_capsule
from app.utils.timezone import CAPSULE_UNLOCK_UTC, now_utc
from app.schemas.capsules import (
    CreateCapsuleRequest, SealCapsuleRequest, OpenCapsuleRequest,
    CapsuleStatusResponse, CapsuleContentResponse, AdminCapsuleSummary,
)
from fastapi import HTTPException


def _one_year_from_now() -> datetime:
    return now_utc() + timedelta(days=365)


def create_or_update_capsule(user_id: str, request: CreateCapsuleRequest) -> CapsuleStatusResponse:
    capsule_type = request.capsule_type  # "self" or "saniya"
    existing = db.time_capsules().find_one({
        "user_id": ObjectId(user_id),
        "capsule_type": capsule_type,
    })

    if existing and existing["status"] in ("sealed", "opened"):
        raise HTTPException(
            status_code=400,
            detail=f"Your {'letter to Saniya' if capsule_type == 'saniya' else 'Time Capsule'} is already sealed and cannot be edited"
        )

    now = now_utc()
    unlock_at = _one_year_from_now()

    if existing:
        db.time_capsules().update_one(
            {"_id": existing["_id"]},
            {"$set": {
                "title": request.title,
                "content_draft": request.content,
                "attachment_urls": request.attachment_urls,
                "updated_at": now,
            }},
        )
    else:
        db.time_capsules().insert_one({
            "user_id": ObjectId(user_id),
            "title": request.title,
            "content_draft": request.content,
            "encrypted_content": None,
            "attachment_urls": request.attachment_urls,
            "created_at": now,
            "updated_at": now,
            "unlock_at": unlock_at,
            "status": "draft",
            "opened_at": None,
            "capsule_type": capsule_type,
        })

    return get_capsule_status(user_id)


def seal_capsule(user_id: str, request: SealCapsuleRequest) -> CapsuleStatusResponse:
    capsule_type = request.capsule_type
    existing = db.time_capsules().find_one({
        "user_id": ObjectId(user_id),
        "capsule_type": capsule_type,
    })
    if not existing:
        raise HTTPException(status_code=404, detail="No capsule to seal")
    if existing["status"] != "draft":
        raise HTTPException(status_code=400, detail="Capsule is already sealed or opened")

    # For self-capsules, verify password (used for encryption key)
    # For saniya-capsules, we store plain text (Saniya will read it)
    from app.utils.security import verify_password
    user = db.users().find_one({"_id": ObjectId(user_id)})
    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect password. Cannot seal capsule.")

    draft_content = existing.get("content_draft", "")
    if not draft_content:
        raise HTTPException(status_code=400, detail="Cannot seal an empty capsule")

    now = now_utc()

    if capsule_type == "self":
        # Encrypt — only owner can read
        encrypted = encrypt_capsule(draft_content, request.password, user_id)
        db.time_capsules().update_one(
            {"_id": existing["_id"]},
            {"$set": {
                "encrypted_content": encrypted,
                "content_draft": None,
                "status": "sealed",
                "sealed_at": now,
                "updated_at": now,
            }},
        )
    else:
        # saniya type — stored encrypted with a fixed server key so admin can read after unlock
        # Use user_id + "saniya" as a deterministic key so it's not the user's password
        server_key = f"saniya_reads_{user_id}"
        encrypted = encrypt_capsule(draft_content, server_key, user_id)
        db.time_capsules().update_one(
            {"_id": existing["_id"]},
            {"$set": {
                "encrypted_content": encrypted,
                "content_draft": None,
                "status": "sealed",
                "sealed_at": now,
                "updated_at": now,
            }},
        )

    return get_capsule_status(user_id)


def get_capsule_status(user_id: str) -> CapsuleStatusResponse:
    self_capsule = db.time_capsules().find_one({
        "user_id": ObjectId(user_id),
        "capsule_type": "self",
    })
    saniya_capsule = db.time_capsules().find_one({
        "user_id": ObjectId(user_id),
        "capsule_type": "saniya",
    })

    is_unlocked = False
    unlock_at = None
    if self_capsule:
        unlock_at = self_capsule.get("unlock_at")
        if unlock_at and now_utc() >= unlock_at:
            is_unlocked = True

    return CapsuleStatusResponse(
        has_capsule=bool(self_capsule),
        has_saniya_capsule=bool(saniya_capsule),
        status=self_capsule["status"] if self_capsule else None,
        saniya_capsule_status=saniya_capsule["status"] if saniya_capsule else None,
        created_at=self_capsule.get("created_at") if self_capsule else None,
        unlock_at=unlock_at,
        opened_at=self_capsule.get("opened_at") if self_capsule else None,
        is_unlocked=is_unlocked,
        saniya_capsule_id=str(saniya_capsule["_id"]) if saniya_capsule else None,
    )


def open_capsule(user_id: str, request: OpenCapsuleRequest) -> CapsuleContentResponse:
    self_capsule = db.time_capsules().find_one({
        "user_id": ObjectId(user_id),
        "capsule_type": "self",
    })
    if not self_capsule:
        raise HTTPException(status_code=404, detail="No capsule found")
    if self_capsule["status"] == "draft":
        raise HTTPException(status_code=400, detail="Capsule has not been sealed yet")

    unlock_at = self_capsule.get("unlock_at")
    if unlock_at and now_utc() < unlock_at:
        from app.utils.timezone import to_ist
        unlock_ist = to_ist(unlock_at).strftime("%d %B %Y at %I:%M %p IST")
        raise HTTPException(
            status_code=403,
            detail=f"Your Time Capsule is still sealed until {unlock_ist}",
        )

    try:
        plaintext = decrypt_capsule(self_capsule["encrypted_content"], request.password, user_id)
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Incorrect password. If your password was reset, the capsule content cannot be recovered."
        )

    now = now_utc()
    if self_capsule["status"] == "sealed":
        db.time_capsules().update_one(
            {"_id": self_capsule["_id"]},
            {"$set": {"status": "opened", "opened_at": now}},
        )
        opened_at = now
    else:
        opened_at = self_capsule.get("opened_at", now)

    return CapsuleContentResponse(
        capsule_id=str(self_capsule["_id"]),
        title=self_capsule["title"],
        content=plaintext,
        attachment_urls=self_capsule.get("attachment_urls", []),
        created_at=self_capsule["created_at"],
        opened_at=opened_at,
        capsule_type="self",
    )


def admin_open_saniya_capsule(capsule_id: str) -> CapsuleContentResponse:
    """Admin opens a 'letter to Saniya' capsule after unlock date."""
    capsule = db.time_capsules().find_one({
        "_id": ObjectId(capsule_id),
        "capsule_type": "saniya",
    })
    if not capsule:
        raise HTTPException(status_code=404, detail="Capsule not found")

    unlock_at = capsule.get("unlock_at")
    if unlock_at and now_utc() < unlock_at:
        from app.utils.timezone import to_ist
        unlock_ist = to_ist(unlock_at).strftime("%d %B %Y at %I:%M %p IST")
        raise HTTPException(
            status_code=403,
            detail=f"This capsule is still sealed until {unlock_ist}",
        )

    user_id = str(capsule["user_id"])
    server_key = f"saniya_reads_{user_id}"
    try:
        plaintext = decrypt_capsule(capsule["encrypted_content"], server_key, user_id)
    except Exception:
        raise HTTPException(status_code=500, detail="Could not decrypt capsule")

    now = now_utc()
    if capsule["status"] == "sealed":
        db.time_capsules().update_one(
            {"_id": capsule["_id"]},
            {"$set": {"status": "opened", "opened_at": now}},
        )

    return CapsuleContentResponse(
        capsule_id=capsule_id,
        title=capsule["title"],
        content=plaintext,
        attachment_urls=capsule.get("attachment_urls", []),
        created_at=capsule["created_at"],
        opened_at=capsule.get("opened_at", now),
        capsule_type="saniya",
    )


def list_saniya_capsules_for_admin() -> list[AdminCapsuleSummary]:
    """List all 'letter to Saniya' capsules for the admin dashboard."""
    capsules = list(db.time_capsules().find({"capsule_type": "saniya", "status": {"$ne": "draft"}}))
    result = []
    for c in capsules:
        user = db.users().find_one({"_id": c["user_id"]}, {"display_name": 1})
        result.append(AdminCapsuleSummary(
            capsule_id=str(c["_id"]),
            recipient_name=user["display_name"] if user else "Unknown",
            title=c["title"],
            created_at=c["created_at"],
            unlock_at=c["unlock_at"],
            status=c["status"],
            opened_at=c.get("opened_at"),
        ))
    return sorted(result, key=lambda x: x.created_at, reverse=True)
