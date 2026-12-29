from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.schemas.letters import CreateLetterRequest, UpdateLetterRequest, ScheduleLetterRequest
from app.services import letter_service
from app.routes.deps import require_admin
from app import database as db
from bson import ObjectId

router = APIRouter(prefix="/api/admin", tags=["admin-letters"])


@router.get("/overview")
async def overview(admin=Depends(require_admin)):
    total_friends = db.users().count_documents({"role": "recipient"})
    drafts = db.letters().count_documents({"status": "draft"})
    scheduled = db.letters().count_documents({"status": "scheduled"})
    released = db.letters().count_documents({"status": "released"})
    opened = db.reading_activity().count_documents({})
    unread = db.messages().count_documents({"read_at": None})
    return {
        "total_friends": total_friends,
        "drafts": drafts,
        "scheduled": scheduled,
        "released": released,
        "opened": opened,
        "unread_messages": unread,
    }


@router.post("/letters", status_code=201)
async def create_letter(body: CreateLetterRequest, admin=Depends(require_admin)):
    return letter_service.create_letter(admin["user_id"], body)


@router.get("/letters")
async def list_letters(
    status: Optional[str] = Query(None),
    admin=Depends(require_admin),
):
    return letter_service.list_letters(status_filter=status)


@router.get("/letters/to-saniya")
async def list_letters_to_saniya(admin=Depends(require_admin)):
    letters = list(db.messages().find({
        "message_type": "letter",
    }).sort("created_at", -1))
    result = []
    for letter in letters:
        sender_id = str(letter["sender_id"])
        sender = db.users().find_one({"_id": letter["sender_id"]}, {"display_name": 1})
        result.append({
            "message_id": str(letter["_id"]),
            "recipient_id": sender_id,
            "recipient_name": sender["display_name"] if sender else "Friend",
            "title": letter.get("letter_title", "Letter to Saniya"),
            "content": letter.get("letter_content", letter["content"]),
            "created_at": letter["created_at"],
        })
    return result


@router.get("/letters/{letter_id}")
async def get_letter(letter_id: str, admin=Depends(require_admin)):
    return letter_service.get_letter(letter_id)


@router.patch("/letters/{letter_id}")
async def update_letter(letter_id: str, body: UpdateLetterRequest, admin=Depends(require_admin)):
    return letter_service.update_letter(letter_id, body)


@router.delete("/letters/{letter_id}", status_code=204)
async def delete_letter(letter_id: str, admin=Depends(require_admin)):
    letter_service.delete_letter(letter_id)


@router.post("/letters/{letter_id}/schedule")
async def schedule_letter(letter_id: str, body: ScheduleLetterRequest, admin=Depends(require_admin)):
    return letter_service.schedule_letter(letter_id, body)


@router.post("/letters/{letter_id}/cancel")
async def cancel_letter(letter_id: str, admin=Depends(require_admin)):
    return letter_service.cancel_letter(letter_id)


@router.post("/letters/{letter_id}/release")
async def release_letter(letter_id: str, admin=Depends(require_admin)):
    return letter_service.release_letter(letter_id)


@router.get("/letters/{letter_id}/stats")
async def letter_stats(letter_id: str, admin=Depends(require_admin)):
    return letter_service.get_letter_stats(letter_id)


@router.post("/upload")
async def get_upload_signature(admin=Depends(require_admin)):
    from app.services.upload_service import generate_upload_signature
    return generate_upload_signature("letters", "letter", "image")


@router.post("/upload/video")
async def get_video_upload_signature(admin=Depends(require_admin)):
    from app.services.upload_service import generate_upload_signature
    return generate_upload_signature("letters/videos", "video", "video")


@router.get("/conversations")
async def list_conversations(admin=Depends(require_admin)):
    from app.services.message_service import list_conversations_for_admin
    return list_conversations_for_admin()
