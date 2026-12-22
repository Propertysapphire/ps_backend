"""Authentication, session rotation, and admin user management service."""

import logging
from datetime import datetime, timezone

import jwt
from fastapi import HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models.admin_user import AdminUser
from app.models.refresh_session import RefreshSession
from app.schemas.admin_user import AdminUserCreate, AdminUserUpdate
from app.utils.security import (
    create_access_token,
    create_refresh_token,
    decode_jwt_token,
    generate_csrf_token,
    hash_password,
    hash_token,
    validate_password_strength,
    verify_password,
)


logger = logging.getLogger(__name__)


def _ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def authenticate_user(*, db: Session, email: str, password: str) -> AdminUser:
    normalized_email = email.strip().lower()
    user = db.scalar(select(AdminUser).where(AdminUser.email == normalized_email))
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive. Please contact an administrator.",
        )

    return user


def issue_session_tokens(*, db: Session, user: AdminUser) -> tuple[str, str, str]:
    access_token = create_access_token(
        user_id=user.id,
        email=user.email,
        role=user.role,
        token_version=user.token_version,
    )
    refresh_token, jti, expires_at = create_refresh_token(
        user_id=user.id,
        token_version=user.token_version,
    )
    csrf_token = generate_csrf_token()

    session = RefreshSession(
        user_id=user.id,
        jti=jti,
        token_hash=hash_token(refresh_token),
        expires_at=expires_at,
        revoked_at=None,
    )
    db.add(session)
    db.commit()
    return access_token, refresh_token, csrf_token


def rotate_refresh_token(*, db: Session, raw_refresh_token: str) -> tuple[AdminUser, str, str, str]:
    try:
        payload = decode_jwt_token(raw_refresh_token, expected_type="refresh")
    except jwt.PyJWTError as exc:
        logger.warning(
            "Refresh rejected has_refresh_cookie=True jwt_decoded=False failure=%s",
            type(exc).__name__,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh session.",
        )

    jti = str(payload.get("jti", ""))
    try:
        user_id = int(payload.get("sub", "0"))
    except (TypeError, ValueError):
        logger.warning("Refresh rejected has_refresh_cookie=True jwt_decoded=True failure=invalid_sub")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh session.",
        )

    session = db.scalar(
        select(RefreshSession)
        .where(RefreshSession.jti == jti)
        .with_for_update()
    )

    now = datetime.now(timezone.utc)
    if session is None or session.user_id != user_id:
        logger.warning(
            "Refresh rejected has_refresh_cookie=True jwt_decoded=True session_exists=%s session_active=False reason=session_not_found",
            session is not None,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh session not found.",
        )

    if session.revoked_at is not None:
        logger.warning(
            "Refresh rejected has_refresh_cookie=True jwt_decoded=True session_exists=True session_active=False reason=revoked_reuse_detected",
        )
        # Refresh token reuse detected — revoke all active sessions for this user
        db.execute(
            update(RefreshSession)
            .where(
                RefreshSession.user_id == user_id,
                RefreshSession.revoked_at.is_(None),
            )
            .values(revoked_at=now)
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh session has been revoked. Please log in again.",
        )

    if session.token_hash != hash_token(raw_refresh_token) or _ensure_utc(session.expires_at) < now:
        logger.warning(
            "Refresh rejected has_refresh_cookie=True jwt_decoded=True session_exists=True session_active=False reason=expired_or_hash_mismatch",
        )
        session.revoked_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh session expired. Please log in again.",
        )

    user = db.scalar(select(AdminUser).where(AdminUser.id == user_id))
    if not user or not user.is_active or user.token_version != payload.get("tv"):
        logger.warning(
            "Refresh rejected has_refresh_cookie=True jwt_decoded=True session_exists=True session_active=False reason=user_inactive_or_tv_mismatch",
        )
        session.revoked_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account is inactive or session invalidated.",
        )

    # Rotate: revoke old session and issue a fresh pair
    session.revoked_at = now
    access_token = create_access_token(
        user_id=user.id,
        email=user.email,
        role=user.role,
        token_version=user.token_version,
    )
    new_refresh_token, new_jti, new_expires_at = create_refresh_token(
        user_id=user.id,
        token_version=user.token_version,
    )
    csrf_token = generate_csrf_token()

    db.add(
        RefreshSession(
            user_id=user.id,
            jti=new_jti,
            token_hash=hash_token(new_refresh_token),
            expires_at=new_expires_at,
            revoked_at=None,
        )
    )
    db.commit()
    return user, access_token, new_refresh_token, csrf_token


def revoke_refresh_token(*, db: Session, raw_refresh_token: str | None) -> None:
    if not raw_refresh_token:
        return
    try:
        payload = decode_jwt_token(raw_refresh_token, expected_type="refresh")
    except jwt.PyJWTError:
        return

    jti = payload.get("jti")
    if not jti:
        return

    now = datetime.now(timezone.utc)
    db.execute(
        update(RefreshSession)
        .where(
            RefreshSession.jti == str(jti),
            RefreshSession.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )
    db.commit()


def _count_active_admins(db: Session) -> int:
    return (
        db.scalar(
            select(func.count(AdminUser.id)).where(
                AdminUser.role == "admin",
                AdminUser.is_active.is_(True),
            )
        )
        or 0
    )


def _revoke_all_user_sessions(db: Session, user: AdminUser) -> None:
    now = datetime.now(timezone.utc)
    user.token_version += 1
    db.execute(
        update(RefreshSession)
        .where(
            RefreshSession.user_id == user.id,
            RefreshSession.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )


def create_admin_user(*, db: Session, payload: AdminUserCreate) -> AdminUser:
    normalized_email = payload.email.strip().lower()
    existing = db.scalar(select(AdminUser).where(AdminUser.email == normalized_email))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    strength_errors = validate_password_strength(payload.password)
    if strength_errors:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=" ".join(strength_errors),
        )

    user = AdminUser(
        name=payload.name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        is_active=payload.is_active,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def list_admin_users(*, db: Session, skip: int = 0, limit: int = 50) -> dict:
    total = db.scalar(select(func.count(AdminUser.id))) or 0
    items = db.scalars(
        select(AdminUser)
        .order_by(AdminUser.created_at.desc(), AdminUser.id.desc())
        .offset(skip)
        .limit(limit)
    ).all()
    return {"total": total, "items": items}


def get_admin_user_by_id(*, db: Session, user_id: int) -> AdminUser:
    user = db.scalar(select(AdminUser).where(AdminUser.id == user_id))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found.",
        )
    return user


def update_admin_user(
    *,
    db: Session,
    user_id: int,
    payload: AdminUserUpdate,
    acting_user: AdminUser,
) -> AdminUser:
    user = get_admin_user_by_id(db=db, user_id=user_id)

    if payload.email is not None:
        normalized_email = payload.email.strip().lower()
        if normalized_email != user.email:
            duplicate = db.scalar(
                select(AdminUser).where(
                    AdminUser.email == normalized_email,
                    AdminUser.id != user.id,
                )
            )
            if duplicate:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="An account with this email already exists.",
                )
            user.email = normalized_email

    if payload.name is not None:
        user.name = payload.name.strip()

    if payload.role is not None and payload.role != user.role:
        if user.id == acting_user.id and payload.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot remove your own admin role.",
            )
        if user.role == "admin" and user.is_active and payload.role != "admin":
            if _count_active_admins(db) <= 1:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot demote the last active admin account.",
                )
        user.role = payload.role
        _revoke_all_user_sessions(db, user)

    if payload.is_active is not None and payload.is_active != user.is_active:
        if user.id == acting_user.id and not payload.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot deactivate your own account.",
            )
        if user.role == "admin" and user.is_active and not payload.is_active:
            if _count_active_admins(db) <= 1:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot deactivate the last active admin account.",
                )
        user.is_active = payload.is_active
        if not payload.is_active:
            _revoke_all_user_sessions(db, user)

    if payload.password is not None:
        strength_errors = validate_password_strength(payload.password)
        if strength_errors:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=" ".join(strength_errors),
            )
        user.password_hash = hash_password(payload.password)
        _revoke_all_user_sessions(db, user)

    db.commit()
    db.refresh(user)
    return user


def update_admin_user_status(
    *,
    db: Session,
    user_id: int,
    is_active: bool,
    acting_user: AdminUser,
) -> AdminUser:
    user = get_admin_user_by_id(db=db, user_id=user_id)

    if user.id == acting_user.id and not is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot deactivate your own account.",
        )

    if user.role == "admin" and user.is_active and not is_active:
        if _count_active_admins(db) <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot deactivate the last active admin account.",
            )

    user.is_active = is_active
    if not is_active:
        _revoke_all_user_sessions(db, user)

    db.commit()
    db.refresh(user)
    return user
