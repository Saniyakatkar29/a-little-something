from datetime import datetime, timezone
from bson import ObjectId
from app import database as db
from app.schemas.memories import CreateMemoryRequest, MemoryResponse, MemoryLaneResponse
from fastapi import HTTPException


def _to_response(m: dict) -> MemoryResponse:
    return MemoryResponse(
        memory_id=str(m["_id"]),
        image_url=m.get("image_url", ""),
        caption=m.get("caption"),
        media_type=m.get("media_type", "image"),
        created_at=m["created_at"],
    )


def add_memory(recipient_id: str, request: CreateMemoryRequest) -> MemoryResponse:
    """Add a media item to a specific recipient's memory lane."""
    # Verify recipient exists
    user = db.users().find_one({"_id": ObjectId(recipient_id), "role": "recipient"})
    if not user:
        raise HTTPException(status_code=404, detail="Recipient not found")

    now = datetime.now(timezone.utc)
    doc = {
        "recipient_id": ObjectId(recipient_id),
        "image_url": request.image_url,
        "caption": request.caption,
        "media_type": request.media_type,
        "created_at": now,
    }
    result = db.get_db()["memories"].insert_one(doc)
    doc["_id"] = result.inserted_id
    return _to_response(doc)


def get_my_memory_lane(user_id: str) -> MemoryLaneResponse:
    """Get the authenticated recipient's own memory lane."""
    user = db.users().find_one({"_id": ObjectId(user_id)}, {"display_name": 1})
    items = list(db.get_db()["memories"].find(
        {"recipient_id": ObjectId(user_id)}
    ).sort("created_at", 1))
    return MemoryLaneResponse(
        recipient_id=user_id,
        recipient_name=user["display_name"] if user else "Friend",
        items=[_to_response(m) for m in items],
    )


def get_recipient_memory_lane(recipient_id: str) -> MemoryLaneResponse:
    """Admin: get any recipient's memory lane."""
    user = db.users().find_one({"_id": ObjectId(recipient_id), "role": "recipient"}, {"display_name": 1})
    if not user:
        raise HTTPException(status_code=404, detail="Recipient not found")
    items = list(db.get_db()["memories"].find(
        {"recipient_id": ObjectId(recipient_id)}
    ).sort("created_at", 1))
    return MemoryLaneResponse(
        recipient_id=recipient_id,
        recipient_name=user["display_name"],
        items=[_to_response(m) for m in items],
    )


def list_all_lanes_summary():
    """Admin: list all recipients with their memory count."""
    users = list(db.users().find({"role": "recipient"}).sort("display_name", 1))
    result = []
    for u in users:
        count = db.get_db()["memories"].count_documents({"recipient_id": u["_id"]})
        result.append({
            "user_id": str(u["_id"]),
            "display_name": u["display_name"],
            "username": u["username"],
            "media_count": count,
        })
    return result


def delete_memory(memory_id: str, recipient_id: str = None) -> None:
    query = {"_id": ObjectId(memory_id)}
    if recipient_id:
        query["recipient_id"] = ObjectId(recipient_id)
    db.get_db()["memories"].delete_one(query)
