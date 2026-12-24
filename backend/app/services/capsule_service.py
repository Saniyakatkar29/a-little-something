from datetime import datetime, timezone
from bson import ObjectId
from app import database as db
from app.utils.crypto import encrypt_capsule, decrypt_capsule
from app.utils.timezone import CAPSULE_UNLOCK_UTC, now_utc
from app.schemas.capsules import (
    CreateCapsuleRequest, SealCapsuleRequest, OpenCapsuleRequest,
    CapsuleStatusResponse, CapsuleContentResponse,
)
from fastapi import HTTPException


def create_or_update_capsule(user_id: str, request: CreateCapsuleRequest) -> CapsuleStatusResponse:
    existing = db.time_capsules().find_one({"user_id": ObjectId(user_id)})
    if existing and existing["status"] == "sealed":
        raise HTTPException(status_code=400, detail="Your Time Capsule is already sealed and cannot be edited")
    if existing and existing["status"] == "opened":
        raise HTTPException(status_code=400, detail="Your Time Capsule has already been opened")

    now = now_utc()
    if existing:
        db.time_capsules().update_one(
            {"user_id": ObjectId(user_id)},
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
            "unlock_at": CAPSULE_UNLOCK_UTC,
            "status": "draft",
            "opened_at": None,
        })

    return get_capsule_status(user_id)


def seal_capsule(user_id: str, request: SealCapsuleRequest) -> CapsuleStatusResponse:
    existing = db.time_capsules().find_one({"user_id": ObjectId(user_id)})
    if not existing:
        raise HTTPException(status_code=404, detail="No capsule to seal")
    if existing["status"] != "draft":
        raise HTTPException(status_code=400, detail="Capsule is already sealed or opened")

    # Verify password by checking against the user's hash
    from app import database as db_module
    from app.utils.security import verify_password
    user = db_module.users().find_one({"_id": ObjectId(user_id)})
    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect password. Cannot seal capsule.")

    draft_content = existing.get("content_draft", "")
    if not draft_content:
        raise HTTPException(status_code=400, detail="Cannot seal an empty capsule")

    encrypted = encrypt_capsule(draft_content, request.password, user_id)
    now = now_utc()
    db.time_capsules().update_one(
        {"user_id": ObjectId(user_id)},
        {"$set": {
            "encrypted_content": encrypted,
            "content_draft": None,  # Remove plain text
            "status": "sealed",
            "sealed_at": now,
            "updated_at": now,
        }},
    )
    return get_capsule_status(user_id)


def get_capsule_status(user_id: str) -> CapsuleStatusResponse:
    capsule = db.time_capsules().find_one({"user_id": ObjectId(user_id)})
    if not capsule:
        return CapsuleStatusResponse(has_capsule=False, is_unlocked=False)

    is_unlocked = now_utc() >= CAPSULE_UNLOCK_UTC
    return CapsuleStatusResponse(
        has_capsule=True,
        status=capsule["status"],
        created_at=capsule.get("created_at"),
        unlock_at=capsule.get("unlock_at"),
        opened_at=capsule.get("opened_at"),
        is_unlocked=is_unlocked,
    )


def open_capsule(user_id: str, request: OpenCapsuleRequest) -> CapsuleContentResponse:
    if now_utc() < CAPSULE_UNLOCK_UTC:
        raise HTTPException(
            status_code=403,
            detail="Your Time Capsule is still sealed until 1 January 2028 at 12:00 AM IST",
        )

    capsule = db.time_capsules().find_one({"user_id": ObjectId(user_id)})
    if not capsule:
        raise HTTPException(status_code=404, detail="No capsule found")
    if capsule["status"] == "draft":
        raise HTTPException(status_code=400, detail="Capsule has not been sealed yet")

    try:
        plaintext = decrypt_capsule(capsule["encrypted_content"], request.password, user_id)
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Incorrect password. If your password was reset, the capsule content cannot be recovered."
        )

    # Record first open
    now = now_utc()
    if capsule["status"] == "sealed":
        db.time_capsules().update_one(
            {"user_id": ObjectId(user_id)},
            {"$set": {"status": "opened", "opened_at": now}},
        )
        opened_at = now
    else:
        opened_at = capsule.get("opened_at", now)

    return CapsuleContentResponse(
        capsule_id=str(capsule["_id"]),
        title=capsule["title"],
        content=plaintext,
        attachment_urls=capsule.get("attachment_urls", []),
        created_at=capsule["created_at"],
        opened_at=opened_at,
    )
