from datetime import datetime, timezone
from bson import ObjectId
from app import database as db
from app.utils.security import verify_password, hash_password, create_access_token, needs_rehash
from app.schemas.auth import LoginRequest, MeResponse, ChangePasswordRequest
from fastapi import HTTPException, status


def login(request: LoginRequest) -> tuple[MeResponse, str]:
    """Verify credentials and return (MeResponse, jwt_token)."""
    user = db.users().find_one({"username": request.username, "is_active": True})
    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )

    # Rehash if parameters have changed
    if needs_rehash(user["password_hash"]):
        new_hash = hash_password(request.password)
        db.users().update_one(
            {"_id": user["_id"]},
            {"$set": {"password_hash": new_hash, "updated_at": datetime.now(timezone.utc)}},
        )

    user_id = str(user["_id"])
    token = create_access_token(user_id=user_id, role=user["role"])
    me = MeResponse(
        user_id=user_id,
        display_name=user["display_name"],
        role=user["role"],
        must_change_password=user.get("must_change_password", False),
    )
    return me, token


def get_me(user_id: str) -> MeResponse:
    user = db.users().find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return MeResponse(
        user_id=str(user["_id"]),
        display_name=user["display_name"],
        role=user["role"],
        must_change_password=user.get("must_change_password", False),
    )


def change_password(user_id: str, request: ChangePasswordRequest) -> None:
    user = db.users().find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not verify_password(request.current_password, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    new_hash = hash_password(request.new_password)
    db.users().update_one(
        {"_id": ObjectId(user_id)},
        {
            "$set": {
                "password_hash": new_hash,
                "must_change_password": False,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )
