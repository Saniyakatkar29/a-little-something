from fastapi import APIRouter, Depends, Response
from app.schemas.users import CreateUserRequest, UpdateUserRequest
from app.services import user_service
from app.routes.deps import require_admin

router = APIRouter(prefix="/api/admin/users", tags=["admin-users"])


@router.post("", status_code=201)
async def create_user(body: CreateUserRequest, admin=Depends(require_admin)):
    return user_service.create_user(body)


@router.post("/bulk", status_code=201)
async def create_users_bulk(body: dict, admin=Depends(require_admin)):
    names = body.get("friends") or []
    if not isinstance(names, list) or not names:
        from fastapi import HTTPException
        raise HTTPException(status_code=422, detail="friends must be a non-empty list of names")
    if len(names) > 100:
        from fastapi import HTTPException
        raise HTTPException(status_code=422, detail="At most 100 friends per import")
    return user_service.create_users_bulk([str(n) for n in names])


@router.get("")
async def list_users(admin=Depends(require_admin)):
    return user_service.list_users()


# NOTE: registered before /{user_id} so the static path always wins
@router.get("/export-csv")
async def export_csv(admin=Depends(require_admin)):
    users = user_service.list_users()
    csv_content = user_service.export_csv(users)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=friends_credentials.csv"},
    )


@router.get("/{user_id}")
async def get_user(user_id: str, admin=Depends(require_admin)):
    return user_service.get_user(user_id)


@router.patch("/{user_id}")
async def update_user(user_id: str, body: UpdateUserRequest, admin=Depends(require_admin)):
    return user_service.update_user(user_id, body)


@router.delete("/{user_id}", status_code=204)
async def delete_user(user_id: str, admin=Depends(require_admin)):
    user_service.delete_user(user_id)


@router.post("/{user_id}/reset-password")
async def reset_password(user_id: str, admin=Depends(require_admin)):
    return user_service.reset_password(user_id)


@router.post("/{user_id}/deactivate")
async def toggle_active(user_id: str, active: bool = False, admin=Depends(require_admin)):
    return user_service.toggle_active(user_id, active)


# ── Recipient self-service profile updates ───────────────────────────────────

from app.routes.deps import require_recipient, get_current_user

@router.patch("/me/profile")
async def update_my_profile(body: UpdateUserRequest, current_user=Depends(get_current_user)):
    """Allow any authenticated user (admin or recipient) to update their own profile."""
    return user_service.update_user(current_user["user_id"], body)
