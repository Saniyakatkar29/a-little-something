from datetime import datetime, timezone
from bson import ObjectId
from app import database as db
from app.schemas.messages import (
    SendMessageRequest, MessageResponse, ConversationResponse, ConversationSummary
)
from fastapi import HTTPException


def _conversation_id(user_a: str, user_b: str) -> str:
    return "_".join(sorted([user_a, user_b]))


def _get_admin_id() -> str:
    admin = db.users().find_one({"role": "admin"}, {"_id": 1})
    if not admin:
        raise HTTPException(status_code=500, detail="Admin account not configured")
    return str(admin["_id"])


def _msg_to_response(msg: dict, current_user_id: str, users_cache: dict) -> MessageResponse:
    sender_id = str(msg["sender_id"])
    sender_name = users_cache.get(sender_id, "Unknown")
    created_at = msg["created_at"]
    if created_at and created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    read_at = msg.get("read_at")
    if read_at and read_at.tzinfo is None:
        read_at = read_at.replace(tzinfo=timezone.utc)
    return MessageResponse(
        message_id=str(msg["_id"]),
        sender_id=sender_id,
        sender_name=sender_name,
        content=msg["content"],
        created_at=created_at,
        read_at=read_at,
        is_own=(sender_id == current_user_id),
        message_type=msg.get("message_type", "message"),
    )


def get_conversation(current_user_id: str, other_user_id: str | None = None) -> ConversationResponse:
    """
    For recipients: other_user_id is the admin.
    For admin: other_user_id is the recipient.
    """
    if other_user_id is None:
        other_user_id = _get_admin_id()

    # Verify both users exist
    current = db.users().find_one({"_id": ObjectId(current_user_id)})
    other = db.users().find_one({"_id": ObjectId(other_user_id)})
    if not current or not other:
        raise HTTPException(status_code=404, detail="User not found")

    # Enforce ownership: recipient can only see their own conversation with admin
    if current["role"] == "recipient":
        admin_id = _get_admin_id()
        if other_user_id != admin_id:
            raise HTTPException(status_code=403, detail="Access denied")

    conv_id = _conversation_id(current_user_id, other_user_id)
    conversation_filter = {
        "conversation_id": conv_id,
        "$nor": [
            {"message_type": "letter"},
            {"content": {"$regex": "^💌 \\*\\*"}},
        ],
    }
    msgs = list(db.messages().find(conversation_filter).sort("created_at", 1))

    users_cache = {
        current_user_id: current["display_name"],
        other_user_id: other["display_name"],
    }

    unread = sum(
        1 for m in msgs
        if str(m["sender_id"]) != current_user_id and m.get("read_at") is None
    )

    # Determine recipient for conversation metadata
    if current["role"] == "admin":
        recipient_id = other_user_id
        recipient_name = other["display_name"]
    else:
        recipient_id = current_user_id
        recipient_name = current["display_name"]

    return ConversationResponse(
        conversation_id=conv_id,
        recipient_id=recipient_id,
        recipient_name=recipient_name,
        messages=[_msg_to_response(m, current_user_id, users_cache) for m in msgs],
        unread_count=unread,
    )


def send_message(sender_id: str, content: str, recipient_id: str | None = None) -> MessageResponse:
    sender = db.users().find_one({"_id": ObjectId(sender_id)})
    if not sender:
        raise HTTPException(status_code=404, detail="Sender not found")

    if sender["role"] == "recipient":
        actual_recipient_id = _get_admin_id()
    else:
        if not recipient_id:
            raise HTTPException(status_code=400, detail="Recipient ID required for admin")
        actual_recipient_id = recipient_id
        # Verify recipient exists
        rec = db.users().find_one({"_id": ObjectId(actual_recipient_id), "role": "recipient"})
        if not rec:
            raise HTTPException(status_code=404, detail="Recipient not found")

    conv_id = _conversation_id(sender_id, actual_recipient_id)
    now = datetime.now(timezone.utc)
    doc = {
        "conversation_id": conv_id,
        "sender_id": ObjectId(sender_id),
        "content": content,
        "created_at": now,
        "read_at": None,
    }
    result = db.messages().insert_one(doc)
    doc["_id"] = result.inserted_id
    recipient_user = db.users().find_one({"_id": ObjectId(actual_recipient_id)}, {"display_name": 1})
    users_cache = {
        sender_id: sender["display_name"],
        actual_recipient_id: recipient_user["display_name"] if recipient_user else "Unknown",
    }
    return _msg_to_response(doc, sender_id, users_cache)


def mark_read(message_id: str, current_user_id: str) -> None:
    msg = db.messages().find_one({"_id": ObjectId(message_id)})
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    if str(msg["sender_id"]) == current_user_id:
        raise HTTPException(status_code=400, detail="Cannot mark your own message as read")
    db.messages().update_one(
        {"_id": ObjectId(message_id)},
        {"$set": {"read_at": datetime.now(timezone.utc)}},
    )


def list_conversations_for_admin() -> list[ConversationSummary]:
    """Return all recipient conversations with unread counts for the admin."""
    admin_id = _get_admin_id()
    recipients = list(db.users().find({"role": "recipient", "is_active": True}))
    summaries = []
    for rec in recipients:
        rec_id = str(rec["_id"])
        conv_id = _conversation_id(admin_id, rec_id)
        conversation_filter = {
            "conversation_id": conv_id,
            "$nor": [
                {"message_type": "letter"},
                {"content": {"$regex": "^💌 \\*\\*"}},
            ],
        }
        last_msg = db.messages().find_one(
            conversation_filter, sort=[("created_at", -1)]
        )
        unread = db.messages().count_documents(
            {
                **conversation_filter,
                "sender_id": ObjectId(rec_id),
                "read_at": None,
            }
        )
        summaries.append(ConversationSummary(
            conversation_id=conv_id,
            recipient_id=rec_id,
            recipient_name=rec["display_name"],
            last_message=last_msg["content"][:80] if last_msg else None,
            last_message_at=last_msg["created_at"].replace(tzinfo=timezone.utc) if last_msg and last_msg["created_at"].tzinfo is None else (last_msg["created_at"] if last_msg else None),
            unread_count=unread,
        ))
    return sorted(summaries, key=lambda s: s.last_message_at or datetime.min.replace(tzinfo=timezone.utc), reverse=True)