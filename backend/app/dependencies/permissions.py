"""Role-based access control dependencies."""

from fastapi import Depends, HTTPException, status

from app.dependencies.authentication import get_current_user
from app.models.admin_user import AdminUser


def require_authenticated_user(
    current_user: AdminUser = Depends(get_current_user),
) -> AdminUser:
    """Allow any active authenticated Admin or Supervisor."""
    if current_user.role not in {"admin", "supervisor"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions.",
        )
    return current_user


def require_admin(
    current_user: AdminUser = Depends(get_current_user),
) -> AdminUser:
    """Restrict access strictly to Admin users."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges required.",
        )
    return current_user


def require_supervisor(
    current_user: AdminUser = Depends(get_current_user),
) -> AdminUser:
    """Allow Supervisor (and Admin) where supervisor-level access is checked."""
    if current_user.role not in {"admin", "supervisor"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Supervisor privileges required.",
        )
    return current_user
