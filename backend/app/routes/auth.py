from fastapi import APIRouter, Request, Response, Depends, HTTPException, HTTPException
from app.schemas.auth import LoginRequest, MeResponse, ChangePasswordRequest
from app.services import auth_service
from app.config import get_settings
from app.middleware.rate_limit import limiter
from app.routes.deps import get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
@limiter.limit("10/15minutes")
async def login(request: Request, response: Response, body: LoginRequest):
    settings = get_settings()
    me, token = auth_service.login(body)
    response.set_cookie(
        key="session",
        value=token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="none" if settings.is_production else settings.cookie_samesite,
        max_age=settings.jwt_expire_days * 86400,
        path="/",
    )
    # Also set csrftoken cookie immediately on login
    import secrets
    csrf = secrets.token_urlsafe(32)
    response.set_cookie(
        key="csrftoken",
        value=csrf,
        httponly=False,
        secure=settings.cookie_secure,
        samesite="none" if settings.is_production else "lax",
        max_age=settings.jwt_expire_days * 86400,
        path="/",
    )
    # Return csrf token in body so frontend can use it even if cookie is blocked
    return {**me.model_dump(), "csrf_token": csrf}


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(key="session", path="/", samesite="none", secure=True)
    return {"message": "Logged out"}


@router.get("/me", response_model=MeResponse)
async def me(current_user: dict = Depends(get_current_user)):
    return auth_service.get_me(current_user["user_id"])


@router.post("/change-password")
async def change_password(
    body: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user),
):
    auth_service.change_password(current_user["user_id"], body)
    return {"message": "Password changed successfully"}


@router.post("/forgot-password")
async def forgot_password(body: dict):
    identifier = (body.get("identifier") or "").strip()
    if not identifier:
        raise HTTPException(status_code=422, detail="Please enter your username or email")
    return auth_service.forgot_password(identifier)
