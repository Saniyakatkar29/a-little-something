from fastapi import Request, HTTPException, status
from app.utils.security import decode_token


def get_current_user(request: Request) -> dict:
    token = request.cookies.get("session")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    payload = decode_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired session")
    return {"user_id": payload["sub"], "role": payload["role"]}


def require_admin(request: Request) -> dict:
    user = get_current_user(request)
    if user["role"] != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


def require_recipient(request: Request) -> dict:
    user = get_current_user(request)
    if user["role"] != "recipient":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Recipient access required")
    return user
