from fastapi import APIRouter, Depends, Response
from app.schemas.letters import ReactionRequest
from app.services import letter_service
from app.services.pdf_service import generate_letter_pdf
from app.utils.timezone import to_ist
from app.routes.deps import require_recipient

router = APIRouter(prefix="/api/recipient/letter", tags=["recipient-letters"])


@router.get("")
async def get_my_letter(recipient=Depends(require_recipient)):
    return letter_service.get_recipient_letter(recipient["user_id"])


@router.get("/pdf")
async def download_pdf(recipient=Depends(require_recipient)):
    from app import database as db
    from bson import ObjectId
    letter = db.letters().find_one(
        {"recipient_id": ObjectId(recipient["user_id"]), "status": "released"}
    )
    if not letter:
        from fastapi import HTTPException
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
    filename = f"a-little-something-{safe_title}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=\"{filename}\""},
    )


@router.post("/open")
async def open_letter(recipient=Depends(require_recipient)):
    letter_service.record_open(recipient["user_id"])
    return {"message": "Recorded"}


@router.post("/favourite")
async def toggle_favourite(recipient=Depends(require_recipient)):
    new_state = letter_service.toggle_favourite(recipient["user_id"])
    return {"is_favourite": new_state}


@router.post("/reaction")
async def set_reaction(body: ReactionRequest, recipient=Depends(require_recipient)):
    letter_service.set_reaction(recipient["user_id"], body.reaction)
    return {"reaction": body.reaction}
