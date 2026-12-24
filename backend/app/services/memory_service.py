from datetime import datetime, timezone
from bson import ObjectId
import uuid
from app import database as db
from app.schemas.memories import CreateMemoryRequest, MemoryResponse, MemoryStripResponse
from fastapi import HTTPException


def _to_response(m: dict) -> MemoryResponse:
    return MemoryResponse(
        memory_id=str(m["_id"]),
        image_url=m["image_url"],
        caption=m.get("caption"),
        strip_id=m.get("strip_id"),
        created_at=m["created_at"],
    )


def add_memory(request: CreateMemoryRequest) -> MemoryResponse:
    now = datetime.now(timezone.utc)
    strip_id = request.strip_id or str(uuid.uuid4())
    doc = {
        "image_url": request.image_url,
        "caption": request.caption,
        "strip_id": strip_id,
        "created_at": now,
    }
    result = db.get_db()["memories"].insert_one(doc)
    doc["_id"] = result.inserted_id
    return _to_response(doc)


def list_all_memories() -> list[MemoryStripResponse]:
    """Return memories grouped into strips, newest first."""
    memories = list(db.get_db()["memories"].find().sort("created_at", 1))
    strips: dict[str, list] = {}
    for m in memories:
        sid = m.get("strip_id", str(m["_id"]))
        strips.setdefault(sid, []).append(m)

    result = []
    for sid, photos in strips.items():
        result.append(MemoryStripResponse(
            strip_id=sid,
            photos=[_to_response(p) for p in photos],
            created_at=photos[0]["created_at"],
        ))
    return sorted(result, key=lambda s: s.created_at, reverse=True)


def delete_memory(memory_id: str) -> None:
    db.get_db()["memories"].delete_one({"_id": ObjectId(memory_id)})
