from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from app.schemas.messages import SendMessageRequest
from app.services import message_service
from app.routes.deps import get_current_user

router = APIRouter(prefix="/api/messages", tags=["messages"])


@router.get("")
async def get_conversation(
    recipient_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] == "recipient":
        # A recipient may never request anyone else's conversation.
        if recipient_id and recipient_id != current_user["user_id"]:
            raise HTTPException(status_code=403, detail="Access denied")
        return message_service.get_conversation(current_user["user_id"])
    else:
        # Admin fetching a specific conversation
        if not recipient_id:
            raise HTTPException(status_code=400, detail="recipient_id required for admin")
        return message_service.get_conversation(current_user["user_id"], recipient_id)


@router.post("")
async def send_message(
    body: SendMessageRequest,
    recipient_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
):
    return message_service.send_message(
        sender_id=current_user["user_id"],
        content=body.content,
        recipient_id=recipient_id if current_user["role"] == "admin" else None,
    )


@router.patch("/{message_id}/read")
async def mark_read(message_id: str, current_user: dict = Depends(get_current_user)):
    message_service.mark_read(message_id, current_user["user_id"])
    return {"message": "Marked as read"}
