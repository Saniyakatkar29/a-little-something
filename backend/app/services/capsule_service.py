from datetime import datetime, timezone, timedelta
from bson import ObjectId
from app import database as db
from app.utils.crypto import encrypt_capsule, decrypt_capsule
from app.utils.timezone import now_utc
from app.schemas.capsules import (
    CreateCapsuleRequest, SealCapsuleRequest, OpenCapsuleRequest,
    CapsuleStatusResponse, CapsuleSummary, CapsuleContentResponse, AdminCapsuleSummary,
)
from fastapi import HTTPException
from bson.errors import InvalidId

MAX_SELF_CAPSULES = 5


def _one_year_from_now() -> datetime:
    return now_utc() + timedelta(days=365)


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _capsule_query(user_id: str, capsule_type: str, capsule_id: str | None = None) -> dict:
    query = {"user_id": ObjectId(user_id), "capsule_type": capsule_type}
    if capsule_id is not None:
        try:
            query["_id"] = ObjectId(capsule_id)
        except (InvalidId, TypeError):
            raise HTTPException(status_code=404, detail="Capsule not found")
    return query


def create_or_update_capsule(user_id: str, request: CreateCapsuleRequest) -> CapsuleStatusResponse:
    capsule_type = request.capsule_type  # "self" or "saniya"
    collection = db.time_capsules()
    query = _capsule_query(user_id, capsule_type, request.capsule_id)
    if request.capsule_id:
        existing = collection.find_one(query)
        if not existing:
            raise HTTPException(status_code=404, detail="Capsule not found")
    elif capsule_type == "self":
        existing = collection.find_one(
            {**query, "status": "draft"},
            sort=[("updated_at", -1), ("created_at", -1)],
        )
    else:
        existing = collection.find_one(query)

    if existing and existing["status"] in ("sealed", "opened"):
        raise HTTPException(
            status_code=400,
            detail=f"Your {'letter to Saniya' if capsule_type == 'saniya' else 'Time Capsule'} is already sealed and cannot be edited"
        )

    if not existing and capsule_type == "self" and collection.count_documents(query) >= MAX_SELF_CAPSULES:
        raise HTTPException(
            status_code=400,
            detail=f"You can create up to {MAX_SELF_CAPSULES} Time Capsules.",
        )

    now = now_utc()
    unlock_at = _one_year_from_now()

    if existing:
        collection.update_one(
            {"_id": existing["_id"]},
            {"$set": {
                "title": request.title,
                "content_draft": request.content,
                "attachment_urls": request.attachment_urls,
                "updated_at": now,
            }},
        )
    else:
        collection.insert_one({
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
    collection = db.time_capsules()
    query = _capsule_query(user_id, capsule_type, request.capsule_id)
    if request.capsule_id:
        existing = collection.find_one(query)
    else:
        existing = collection.find_one(
            {**query, "status": "draft"},
            sort=[("updated_at", -1), ("created_at", -1)],
        )
    if not existing:
        raise HTTPException(status_code=404, detail="No capsule to seal")
    if existing["status"] != "draft":
        raise HTTPException(status_code=400, detail="Capsule is already sealed or opened")

    draft_content = existing.get("content_draft", "")
    if not draft_content:
        raise HTTPException(status_code=400, detail="Cannot seal an empty capsule")

    now = now_utc()
    unlock_at = now + timedelta(days=365)

    if capsule_type == "self":
        # Encrypt with the user's own chosen capsule password
        # This is completely independent of their login password
        encrypted = encrypt_capsule(draft_content, request.password, user_id)
        collection.update_one(
            {"_id": existing["_id"]},
            {"$set": {
                "encrypted_content": encrypted,
                "content_draft": None,
                "status": "sealed",
                "sealed_at": now,
                "unlock_at": unlock_at,
                "updated_at": now,
            }},
        )
    else:
        # saniya type — stored encrypted with a fixed server key so admin can read after unlock
        server_key = f"saniya_reads_{user_id}"
        encrypted = encrypt_capsule(draft_content, server_key, user_id)
        collection.update_one(
            {"_id": existing["_id"]},
            {"$set": {
                "encrypted_content": encrypted,
                "content_draft": None,
                "status": "sealed",
                "sealed_at": now,
                "unlock_at": unlock_at,
                "updated_at": now,
            }},
        )

    return get_capsule_status(user_id)


def get_capsule_status(user_id: str) -> CapsuleStatusResponse:
    self_capsules = list(
        db.time_capsules().find(_capsule_query(user_id, "self")).sort(
            [("updated_at", -1), ("created_at", -1)]
        )
    )
    self_capsule = next(
        (capsule for capsule in self_capsules if capsule["status"] == "draft"),
        self_capsules[0] if self_capsules else None,
    )
    saniya_capsule = db.time_capsules().find_one({
        "user_id": ObjectId(user_id),
        "capsule_type": "saniya",
    })

    summaries = [
        CapsuleSummary(
            capsule_id=str(capsule["_id"]),
            title=capsule["title"],
            content_draft=capsule.get("content_draft"),
            attachment_urls=capsule.get("attachment_urls", []),
            status=capsule["status"],
            created_at=capsule["created_at"],
            unlock_at=capsule.get("unlock_at"),
            opened_at=capsule.get("opened_at"),
            is_unlocked=bool(
                capsule.get("unlock_at")
                and now_utc() >= _as_utc(capsule["unlock_at"])
            ),
        )
        for capsule in self_capsules
    ]

    return CapsuleStatusResponse(
        has_capsule=bool(self_capsules),
        has_saniya_capsule=bool(saniya_capsule),
        capsule_id=str(self_capsule["_id"]) if self_capsule else None,
        title=self_capsule.get("title") if self_capsule else None,
        content_draft=self_capsule.get("content_draft") if self_capsule else None,
        attachment_urls=self_capsule.get("attachment_urls", []) if self_capsule else [],
        capsules=summaries,
        status=self_capsule["status"] if self_capsule else None,
        saniya_capsule_status=saniya_capsule["status"] if saniya_capsule else None,
        created_at=self_capsule.get("created_at") if self_capsule else None,
        unlock_at=self_capsule.get("unlock_at") if self_capsule else None,
        opened_at=self_capsule.get("opened_at") if self_capsule else None,
        is_unlocked=bool(
            self_capsule
            and self_capsule.get("unlock_at")
            and now_utc() >= _as_utc(self_capsule["unlock_at"])
        ),
        saniya_capsule_id=str(saniya_capsule["_id"]) if saniya_capsule else None,
    )


def open_capsule(user_id: str, request: OpenCapsuleRequest) -> CapsuleContentResponse:
    query = _capsule_query(user_id, "self", request.capsule_id)
    if request.capsule_id:
        self_capsule = db.time_capsules().find_one(query)
    else:
        self_capsule = db.time_capsules().find_one(
            query,
            sort=[("updated_at", -1), ("created_at", -1)],
        )
    if not self_capsule:
        raise HTTPException(status_code=404, detail="No capsule found")
    if self_capsule["status"] == "draft":
        raise HTTPException(status_code=400, detail="Capsule has not been sealed yet")

    unlock_at = self_capsule.get("unlock_at")
    if unlock_at and now_utc() < _as_utc(unlock_at):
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
    if unlock_at and now_utc() < _as_utc(unlock_at):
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
