from fastapi import APIRouter, Depends, Response, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from app.schemas.letters import ReactionRequest
from app.services import letter_service
from app.services.pdf_service import generate_letter_pdf
from app.routes.deps import require_recipient
from app.utils.timezone import to_ist
from bson import ObjectId
from app import database as db
from datetime import datetime, timezone

router = APIRouter(prefix="/api/recipient", tags=["recipient-letters"])


class SendLetterToSaniyaRequest(BaseModel):
    title: str = "A Letter to Saniya"
    content: str
    attachments: List[dict] = []


@router.get("/letters")
async def get_my_letters(recipient=Depends(require_recipient)):
    letters = list(db.letters().find(
        {"recipient_id": ObjectId(recipient["user_id"]), "status": {"$ne": "cancelled"}}
    ).sort("created_at", -1))

    result = []
    for letter in letters:
        is_released = letter["status"] == "released"
        reaction_doc = db.reactions().find_one(
            {"letter_id": letter["_id"], "user_id": ObjectId(recipient["user_id"])}
        )
        activity_doc = db.reading_activity().find_one(
            {"letter_id": letter["_id"], "user_id": ObjectId(recipient["user_id"])}
        )
        result.append({
            "letter_id": str(letter["_id"]),
            "title": letter["title"],
            "content": letter.get("content") if is_released else None,
            "attachments": letter.get("attachments", []) if is_released else [],
            "status": letter["status"],
            "released_at": letter.get("released_at"),
            "scheduled_at": letter.get("scheduled_at"),
            "is_released": is_released,
            "is_favourite": reaction_doc.get("is_favourite", False) if reaction_doc else False,
            "reaction": reaction_doc.get("reaction") if reaction_doc else None,
            "read_count": activity_doc.get("read_count", 0) if activity_doc else 0,
            "first_opened_at": activity_doc.get("first_opened_at") if activity_doc else None,
        })
    return result


@router.get("/letter")
async def get_my_latest_letter(recipient=Depends(require_recipient)):
    return letter_service.get_recipient_letter(recipient["user_id"])


@router.post("/letters/to-saniya")
async def send_letter_to_saniya(body: SendLetterToSaniyaRequest, recipient=Depends(require_recipient)):
    """Friend writes and sends a letter to Saniya — stored as a special message."""
    now = datetime.now(timezone.utc)
    # Store as a special message with type "letter"
    user = db.users().find_one({"_id": ObjectId(recipient["user_id"])}, {"display_name": 1})
    admin = db.users().find_one({"role": "admin"}, {"_id": 1})
    if not admin:
        raise HTTPException(status_code=500, detail="Admin not found")

    conv_id = "_".join(sorted([str(recipient["user_id"]), str(admin["_id"])]))
    doc = {
        "conversation_id": conv_id,
        "sender_id": ObjectId(recipient["user_id"]),
        "content": f"💌 **{body.title}**\n\n{body.content}",
        "message_type": "letter",
        "letter_title": body.title,
        "letter_content": body.content,
        "sender_name": user["display_name"] if user else "Friend",
        "attachments": body.attachments,
        "created_at": now,
        "read_at": None,
    }
    result = db.messages().insert_one(doc)
    return {"message_id": str(result.inserted_id), "message": "Your letter has been sent to Saniya ♡"}


@router.get("/letters/to-saniya")
async def get_my_letters_to_saniya(recipient=Depends(require_recipient)):
    """Get all letters this friend has sent to Saniya."""
    admin = db.users().find_one({"role": "admin"}, {"_id": 1})
    if not admin:
        return []
    conv_id = "_".join(sorted([str(recipient["user_id"]), str(admin["_id"])]))
    letters = list(db.messages().find({
        "conversation_id": conv_id,
        "sender_id": ObjectId(recipient["user_id"]),
        "message_type": "letter"
    }).sort("created_at", -1))
    return [{
        "message_id": str(l["_id"]),
        "title": l.get("letter_title", "Letter to Saniya"),
        "content": l.get("letter_content", l["content"]),
        "created_at": l["created_at"],
    } for l in letters]


@router.get("/letter/pdf")
async def download_pdf(recipient=Depends(require_recipient)):
    letter = db.letters().find_one(
        {"recipient_id": ObjectId(recipient["user_id"]), "status": "released"},
        sort=[("created_at", -1)]
    )
    if not letter:
        raise HTTPException(status_code=404, detail="No released letter found")

    user = db.users().find_one({"_id": ObjectId(recipient["user_id"])}, {"display_name": 1})
    released_at = letter.get("released_at")
    if released_at:
        released_at = to_ist(released_at)

    pdf_bytes = generate_letter_pdf(
        recipient_name=user["display_name"] if user else "Friend",
        title=letter["title"],
        content=letter.get("content", ""),
        released_at=released_at,
    )
    safe_title = "".join(c for c in letter["title"] if c.isalnum() or c in " _-")[:40]
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=\"a-little-something-{safe_title}.pdf\""},
    )


@router.get("/letters/{letter_id}/pdf")
async def download_specific_pdf(letter_id: str, recipient=Depends(require_recipient)):
    letter = db.letters().find_one({
        "_id": ObjectId(letter_id),
        "recipient_id": ObjectId(recipient["user_id"]),
        "status": "released"
    })
    if not letter:
        raise HTTPException(status_code=404, detail="Letter not found")

    user = db.users().find_one({"_id": ObjectId(recipient["user_id"])}, {"display_name": 1})
    released_at = letter.get("released_at")
    if released_at:
        released_at = to_ist(released_at)

    pdf_bytes = generate_letter_pdf(
        recipient_name=user["display_name"] if user else "Friend",
        title=letter["title"],
        content=letter.get("content", ""),
        released_at=released_at,
    )
    safe_title = "".join(c for c in letter["title"] if c.isalnum() or c in " _-")[:40]
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=\"a-little-something-{safe_title}.pdf\""},
    )


@router.post("/letter/open")
async def open_letter_latest(recipient=Depends(require_recipient)):
    letter_service.record_open(recipient["user_id"])
    return {"message": "Recorded"}


@router.post("/letters/{letter_id}/open")
async def open_letter(letter_id: str, recipient=Depends(require_recipient)):
    letter_service.record_open(recipient["user_id"], letter_id=letter_id)
    return {"message": "Recorded"}


@router.post("/letter/favourite")
async def toggle_favourite_latest(recipient=Depends(require_recipient)):
    new_state = letter_service.toggle_favourite(recipient["user_id"])
    return {"is_favourite": new_state}


@router.post("/letters/{letter_id}/favourite")
async def toggle_favourite(letter_id: str, recipient=Depends(require_recipient)):
    new_state = letter_service.toggle_favourite(recipient["user_id"], letter_id=letter_id)
    return {"is_favourite": new_state}


@router.post("/letter/reaction")
async def set_reaction_latest(body: ReactionRequest, recipient=Depends(require_recipient)):
    letter_service.set_reaction(recipient["user_id"], body.reaction)
    return {"reaction": body.reaction}


@router.post("/letters/{letter_id}/reaction")
async def set_reaction(letter_id: str, body: ReactionRequest, recipient=Depends(require_recipient)):
    letter_service.set_reaction(recipient["user_id"], body.reaction, letter_id=letter_id)
    return {"reaction": body.reaction}
