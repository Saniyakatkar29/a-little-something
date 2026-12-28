import bleach
from datetime import datetime, timezone
from bson import ObjectId
from app import database as db
from app.schemas.letters import (
    CreateLetterRequest, UpdateLetterRequest, LetterResponse,
    ScheduleLetterRequest, RecipientLetterResponse, LetterStatsResponse,
)
from app.utils.timezone import now_utc
from fastapi import HTTPException

ALLOWED_TAGS = ["p", "br", "strong", "em", "h2", "h3", "ul", "ol", "li", "u", "s"]
ALLOWED_ATTRS: dict = {}


def _sanitize(html: str) -> str:
    return bleach.clean(html, tags=ALLOWED_TAGS, attributes=ALLOWED_ATTRS, strip=True)


def _letter_to_response(letter: dict, include_content: bool = True) -> LetterResponse:
    recipient = db.users().find_one({"_id": letter["recipient_id"]}, {"display_name": 1})
    return LetterResponse(
        letter_id=str(letter["_id"]),
        recipient_id=str(letter["recipient_id"]),
        recipient_name=recipient["display_name"] if recipient else None,
        title=letter["title"],
        content=letter.get("content") if include_content else None,
        attachments=letter.get("attachments", []),
        status=letter["status"],
        created_at=letter["created_at"],
        updated_at=letter["updated_at"],
        scheduled_at=letter.get("scheduled_at"),
        released_at=letter.get("released_at"),
        version=letter.get("version", 1),
    )


def create_letter(admin_id: str, request: CreateLetterRequest) -> LetterResponse:
    recipient = db.users().find_one(
        {"_id": ObjectId(request.recipient_id), "role": "recipient"}
    )
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")

    now = now_utc()
    doc = {
        "recipient_id": ObjectId(request.recipient_id),
        "created_by": ObjectId(admin_id),
        "title": request.title,
        "content": _sanitize(request.content),
        "attachments": request.attachments,
        "status": "draft",
        "created_at": now,
        "updated_at": now,
        "scheduled_at": None,
        "released_at": None,
        "version": 1,
    }
    result = db.letters().insert_one(doc)
    doc["_id"] = result.inserted_id
    return _letter_to_response(doc)


def list_letters(status_filter: str | None = None) -> list[LetterResponse]:
    query: dict = {}
    if status_filter:
        query["status"] = status_filter
    letters = db.letters().find(query).sort("updated_at", -1)
    return [_letter_to_response(l) for l in letters]


def get_letter(letter_id: str) -> LetterResponse:
    letter = db.letters().find_one({"_id": ObjectId(letter_id)})
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")
    return _letter_to_response(letter)


def update_letter(letter_id: str, request: UpdateLetterRequest) -> LetterResponse:
    letter = db.letters().find_one({"_id": ObjectId(letter_id)})
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")
    if letter["status"] == "released":
        raise HTTPException(status_code=400, detail="Released letters cannot be edited directly. Use versioning.")

    update: dict = {"updated_at": now_utc()}
    if request.title is not None:
        update["title"] = request.title
    if request.content is not None:
        update["content"] = _sanitize(request.content)
    if request.attachments is not None:
        update["attachments"] = request.attachments
    db.letters().update_one({"_id": ObjectId(letter_id)}, {"$set": update})
    return get_letter(letter_id)


def schedule_letter(letter_id: str, request: ScheduleLetterRequest) -> LetterResponse:
    letter = db.letters().find_one({"_id": ObjectId(letter_id)})
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")
    if letter["status"] not in ("draft", "scheduled"):
        raise HTTPException(status_code=400, detail="Only draft or scheduled letters can be scheduled")
    if request.scheduled_at <= now_utc():
        raise HTTPException(status_code=400, detail="Scheduled time must be in the future")

    db.letters().update_one(
        {"_id": ObjectId(letter_id)},
        {"$set": {
            "status": "scheduled",
            "scheduled_at": request.scheduled_at,
            "updated_at": now_utc(),
        }},
    )
    # Register APScheduler job
    from app.services.scheduler_service import schedule_letter_job
    schedule_letter_job(letter_id, request.scheduled_at)
    return get_letter(letter_id)


def cancel_letter(letter_id: str) -> LetterResponse:
    letter = db.letters().find_one({"_id": ObjectId(letter_id)})
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")
    if letter["status"] not in ("draft", "scheduled"):
        raise HTTPException(status_code=400, detail="Only draft or scheduled letters can be cancelled")
    db.letters().update_one(
        {"_id": ObjectId(letter_id)},
        {"$set": {"status": "cancelled", "updated_at": now_utc()}},
    )
    from app.services.scheduler_service import cancel_letter_job
    cancel_letter_job(letter_id)
    return get_letter(letter_id)


def release_letter(letter_id: str) -> LetterResponse:
    """Mark a letter as released. Idempotent."""
    letter = db.letters().find_one({"_id": ObjectId(letter_id)})
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")
    if letter["status"] == "released":
        return _letter_to_response(letter)
    if letter["status"] not in ("draft", "scheduled"):
        raise HTTPException(status_code=400, detail="Cannot release a cancelled letter")

    now = now_utc()
    db.letters().update_one(
        {"_id": ObjectId(letter_id)},
        {"$set": {"status": "released", "released_at": now, "updated_at": now}},
    )
    return get_letter(letter_id)


def delete_letter(letter_id: str) -> None:
    letter = db.letters().find_one({"_id": ObjectId(letter_id)})
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")
    if letter["status"] not in ("draft", "cancelled"):
        raise HTTPException(status_code=400, detail="Only draft or cancelled letters can be deleted")
    db.letters().delete_one({"_id": ObjectId(letter_id)})


def get_recipient_letter(user_id: str) -> RecipientLetterResponse:
    letter = db.letters().find_one(
        {"recipient_id": ObjectId(user_id), "status": {"$ne": "cancelled"}}
    )
    if not letter:
        raise HTTPException(status_code=404, detail="No letter found")

    is_released = letter["status"] == "released"
    content = letter.get("content") if is_released else None

    # Fetch reaction + favourite
    reaction_doc = db.reactions().find_one(
        {"letter_id": letter["_id"], "user_id": ObjectId(user_id)}
    )
    activity_doc = db.reading_activity().find_one(
        {"letter_id": letter["_id"], "user_id": ObjectId(user_id)}
    )

    return RecipientLetterResponse(
        letter_id=str(letter["_id"]),
        title=letter["title"],
        content=content,
        attachments=letter.get("attachments", []) if is_released else [],
        status=letter["status"],
        released_at=letter.get("released_at"),
        scheduled_at=letter.get("scheduled_at"),
        is_released=is_released,
        is_favourite=reaction_doc.get("is_favourite", False) if reaction_doc else False,
        reaction=reaction_doc.get("reaction") if reaction_doc else None,
        read_count=activity_doc.get("read_count", 0) if activity_doc else 0,
        first_opened_at=activity_doc.get("first_opened_at") if activity_doc else None,
    )


def record_open(user_id: str, letter_id: str = None) -> None:
    query = {"recipient_id": ObjectId(user_id), "status": "released"}
    if letter_id:
        query["_id"] = ObjectId(letter_id)
    letter = db.letters().find_one(query, sort=[("created_at", -1)])
    if not letter:
        return

    letter_id = letter["_id"]
    now = now_utc()
    existing = db.reading_activity().find_one(
        {"letter_id": letter_id, "user_id": ObjectId(user_id)}
    )
    if not existing:
        db.reading_activity().insert_one({
            "letter_id": letter_id,
            "user_id": ObjectId(user_id),
            "first_opened_at": now,
            "last_opened_at": now,
            "read_count": 1,
            "last_session_at": now,
        })
    else:
        # Debounce: only increment if more than 60 seconds since last session
        last_session = existing.get("last_session_at")
        if last_session is not None and last_session.tzinfo is None:
            last_session = last_session.replace(tzinfo=timezone.utc)
        if last_session is None or (now - last_session).total_seconds() > 60:
            db.reading_activity().update_one(
                {"letter_id": letter_id, "user_id": ObjectId(user_id)},
                {"$set": {"last_opened_at": now, "last_session_at": now}, "$inc": {"read_count": 1}},
            )


def toggle_favourite(user_id: str, letter_id: str = None) -> bool:
    query = {"recipient_id": ObjectId(user_id), "status": "released"}
    if letter_id:
        query["_id"] = ObjectId(letter_id)
    letter = db.letters().find_one(query, sort=[("created_at", -1)])
    if not letter:
        raise HTTPException(status_code=404, detail="No released letter found")

    existing = db.reactions().find_one(
        {"letter_id": letter["_id"], "user_id": ObjectId(user_id)}
    )
    now = now_utc()
    if existing:
        new_state = not existing.get("is_favourite", False)
        db.reactions().update_one(
            {"letter_id": letter["_id"], "user_id": ObjectId(user_id)},
            {"$set": {"is_favourite": new_state, "updated_at": now}},
        )
        return new_state
    else:
        db.reactions().insert_one({
            "letter_id": letter["_id"],
            "user_id": ObjectId(user_id),
            "is_favourite": True,
            "reaction": None,
            "created_at": now,
            "updated_at": now,
        })
        return True


def set_reaction(user_id: str, reaction: str, letter_id: str = None) -> None:
    if reaction not in ("\u2764\ufe0f", "\U0001f97a", "\U0001f602"):
        raise HTTPException(status_code=400, detail="Invalid reaction")
    query = {"recipient_id": ObjectId(user_id), "status": "released"}
    if letter_id:
        query["_id"] = ObjectId(letter_id)
    letter = db.letters().find_one(query, sort=[("created_at", -1)])
    if not letter:
        raise HTTPException(status_code=404, detail="No released letter found")

    now = now_utc()
    db.reactions().update_one(
        {"letter_id": letter["_id"], "user_id": ObjectId(user_id)},
        {
            "$set": {"reaction": reaction, "updated_at": now},
            "$setOnInsert": {"is_favourite": False, "created_at": now},
        },
        upsert=True,
    )


def get_letter_stats(letter_id: str) -> LetterStatsResponse:
    letter = db.letters().find_one({"_id": ObjectId(letter_id)})
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")
    recipient = db.users().find_one({"_id": letter["recipient_id"]}, {"display_name": 1})
    activity = db.reading_activity().find_one(
        {"letter_id": letter["_id"], "user_id": letter["recipient_id"]}
    )
    reaction_doc = db.reactions().find_one(
        {"letter_id": letter["_id"], "user_id": letter["recipient_id"]}
    )
    return LetterStatsResponse(
        letter_id=letter_id,
        recipient_name=recipient["display_name"] if recipient else "Unknown",
        title=letter["title"],
        released_at=letter.get("released_at"),
        first_opened_at=activity.get("first_opened_at") if activity else None,
        last_opened_at=activity.get("last_opened_at") if activity else None,
        read_count=activity.get("read_count", 0) if activity else 0,
        reaction=reaction_doc.get("reaction") if reaction_doc else None,
        is_favourite=reaction_doc.get("is_favourite", False) if reaction_doc else False,
    )
