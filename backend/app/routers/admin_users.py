"""FastAPI router for Admin User & Supervisor management (Admin-only)."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.permissions import require_admin
from app.models.admin_user import AdminUser
from app.schemas.admin_user import (
    AdminUserCreate,
    AdminUserListResponse,
    AdminUserOut,
    AdminUserStatusUpdate,
    AdminUserUpdate,
)
from app.services import auth_service

router = APIRouter(prefix="/api/auth/users", tags=["Admin Users"])


@router.post("", response_model=AdminUserOut, status_code=status.HTTP_201_CREATED)
def create_admin_user_endpoint(
    payload: AdminUserCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_admin),
) -> AdminUserOut:
    return auth_service.create_admin_user(db=db, payload=payload)


@router.get("", response_model=AdminUserListResponse)
def list_admin_users_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_admin),
) -> AdminUserListResponse:
    result = auth_service.list_admin_users(db=db, skip=skip, limit=limit)
    return AdminUserListResponse(
        total=result["total"],
        items=[AdminUserOut.model_validate(item) for item in result["items"]],
    )


@router.get("/{user_id}", response_model=AdminUserOut)
def get_admin_user_endpoint(
    user_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_admin),
) -> AdminUserOut:
    return auth_service.get_admin_user_by_id(db=db, user_id=user_id)


@router.put("/{user_id}", response_model=AdminUserOut)
def update_admin_user_endpoint(
    user_id: int,
    payload: AdminUserUpdate,
    db: Session = Depends(get_db),
    current_user: AdminUser = Depends(require_admin),
) -> AdminUserOut:
    return auth_service.update_admin_user(
        db=db,
        user_id=user_id,
        payload=payload,
        acting_user=current_user,
    )


@router.patch("/{user_id}/status", response_model=AdminUserOut)
def update_admin_user_status_endpoint(
    user_id: int,
    payload: AdminUserStatusUpdate,
    db: Session = Depends(get_db),
    current_user: AdminUser = Depends(require_admin),
) -> AdminUserOut:
    return auth_service.update_admin_user_status(
        db=db,
        user_id=user_id,
        is_active=payload.is_active,
        acting_user=current_user,
    )
