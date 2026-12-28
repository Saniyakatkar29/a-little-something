from datetime import datetime, timezone
from bson import ObjectId
from app import database as db
from app.utils.security import verify_password, hash_password, create_access_token, needs_rehash
from app.schemas.auth import LoginRequest, MeResponse, ChangePasswordRequest
from fastapi import HTTPException, status


def login(request: LoginRequest) -> tuple[MeResponse, str]:
    """Verify credentials and return (MeResponse, jwt_token).
    Accepts username OR email as the identifier.
    """
    # Try username first, then email
    user = db.users().find_one({"username": request.username, "is_active": True})
    if not user:
        user = db.users().find_one({"email": request.username, "is_active": True})
    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username, email or password",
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


def forgot_password(identifier: str) -> str:
    """Find user by username or email, generate a temp password, return it.
    The caller shows it once — we never store or send it via email (no email server).
    """
    user = db.users().find_one({"username": identifier})
    if not user:
        user = db.users().find_one({"email": identifier})
    if not user:
        raise HTTPException(
            status_code=404,
            detail="No account found with that username or email address",
        )
    from app.utils.username_gen import generate_temp_password
    temp_password = generate_temp_password()
    new_hash = hash_password(temp_password)
    db.users().update_one(
        {"_id": user["_id"]},
        {"$set": {
            "password_hash": new_hash,
            "must_change_password": True,
            "updated_at": datetime.now(timezone.utc),
        }},
    )
    return {
        "display_name": user["display_name"],
        "temp_password": temp_password,
        "message": "A temporary password has been generated. Use it to log in, then change your password immediately.",
    }
