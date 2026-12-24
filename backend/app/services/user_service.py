import csv
import io
from datetime import datetime, timezone
from bson import ObjectId
from app import database as db
from app.utils.security import hash_password
from app.utils.username_gen import generate_username, generate_temp_password
from app.schemas.users import (
    CreateUserRequest, CreateUserResponse, UpdateUserRequest,
    UserResponse, ResetPasswordResponse,
)
from fastapi import HTTPException


def _user_to_response(user: dict, include_letter_status: bool = True) -> UserResponse:
    user_id = str(user["_id"])
    letter_status = None
    if include_letter_status:
        letter = db.letters().find_one(
            {"recipient_id": ObjectId(user_id), "status": {"$ne": "cancelled"}},
            {"status": 1},
        )
        letter_status = letter["status"] if letter else None

    return UserResponse(
        user_id=user_id,
        display_name=user["display_name"],
        username=user["username"],
        role=user["role"],
        is_active=user.get("is_active", True),
        must_change_password=user.get("must_change_password", False),
        created_at=user["created_at"],
        letter_status=letter_status,
    )


def create_user(request: CreateUserRequest) -> CreateUserResponse:
    username = generate_username(request.display_name)
    temp_password = generate_temp_password()
    password_hash = hash_password(temp_password)
    now = datetime.now(timezone.utc)
    doc = {
        "display_name": request.display_name,
        "username": username,
        "password_hash": password_hash,
        "role": "recipient",
        "is_active": True,
        "must_change_password": True,
        "email": "",
        "created_at": now,
        "updated_at": now,
    }
    result = db.users().insert_one(doc)
    return CreateUserResponse(
        user_id=str(result.inserted_id),
        display_name=request.display_name,
        username=username,
        temp_password=temp_password,
    )


def create_users_bulk(display_names: list[str]) -> list[CreateUserResponse]:
    """Create several recipient accounts in one call. Skips blanks and de-duplicates names."""
    seen: set[str] = set()
    created: list[CreateUserResponse] = []
    for raw in display_names:
        name = raw.strip()
        if not name or name.lower() in seen:
            continue
        seen.add(name.lower())
        created.append(create_user(CreateUserRequest(display_name=name)))
    return created


def list_users() -> list[UserResponse]:
    users = db.users().find({"role": "recipient"}).sort("created_at", -1)
    return [_user_to_response(u) for u in users]


def get_user(user_id: str) -> UserResponse:
    user = db.users().find_one({"_id": ObjectId(user_id), "role": "recipient"})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return _user_to_response(user)


def update_user(user_id: str, request: UpdateUserRequest) -> UserResponse:
    update: dict = {"updated_at": datetime.now(timezone.utc)}
    if request.display_name is not None:
        update["display_name"] = request.display_name
    if request.username is not None:
        existing = db.users().find_one({"username": request.username})
        if existing and str(existing["_id"]) != user_id:
            raise HTTPException(status_code=409, detail="Username already taken")
        update["username"] = request.username
    if request.email is not None:
        update["email"] = request.email
    db.users().update_one({"_id": ObjectId(user_id)}, {"$set": update})
    return get_user(user_id)


def toggle_active(user_id: str, active: bool) -> UserResponse:
    db.users().update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_active": active, "updated_at": datetime.now(timezone.utc)}},
    )
    return get_user(user_id)


def reset_password(user_id: str) -> ResetPasswordResponse:
    user = db.users().find_one({"_id": ObjectId(user_id), "role": "recipient"})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    temp_password = generate_temp_password()
    password_hash = hash_password(temp_password)
    db.users().update_one(
        {"_id": ObjectId(user_id)},
        {
            "$set": {
                "password_hash": password_hash,
                "must_change_password": True,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )
    return ResetPasswordResponse(temp_password=temp_password)


def export_csv(users_list: list[UserResponse], new_credentials: list[dict] | None = None) -> str:
    """Generate a CSV string of usernames. Plain passwords only included if passed explicitly."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["display_name", "username", "temp_password", "status"])
    creds_map = {c["user_id"]: c["temp_password"] for c in (new_credentials or [])}
    for u in users_list:
        writer.writerow([
            u.display_name,
            u.username,
            creds_map.get(u.user_id, "(password not shown)"),
            "active" if u.is_active else "inactive",
        ])
    return output.getvalue()
