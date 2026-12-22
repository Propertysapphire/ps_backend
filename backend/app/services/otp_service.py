"""OTP generation, verification, cooldown, and password reset service."""

from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.admin_user import AdminUser
from app.models.password_reset_otp import PasswordResetOtp
from app.models.refresh_session import RefreshSession
from app.services.email_service import EmailDeliveryError, send_password_reset_otp_email
from app.utils.security import (
    generate_otp_code,
    hash_otp,
    hash_password,
    validate_password_strength,
    verify_otp_hash,
)

OTP_EXPIRY_MINUTES = 5
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60


def _ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def request_password_reset_otp(
    *,
    db: Session,
    email: str,
) -> None:
    normalized_email = email.strip().lower()
    user = db.scalar(select(AdminUser).where(AdminUser.email == normalized_email))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No authorized account found with this email address.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive. Please contact an administrator.",
        )

    now = datetime.now(timezone.utc)
    latest_otp = db.scalar(
        select(PasswordResetOtp)
        .where(PasswordResetOtp.user_id == user.id)
        .order_by(PasswordResetOtp.created_at.desc(), PasswordResetOtp.id.desc())
        .limit(1)
    )
    if latest_otp is not None:
        created_at = _ensure_utc(latest_otp.created_at)
        if (now - created_at).total_seconds() < OTP_RESEND_COOLDOWN_SECONDS:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Please wait 60 seconds before requesting another verification code.",
            )

    # Invalidate previous active OTPs for this user
    db.execute(
        update(PasswordResetOtp)
        .where(
            PasswordResetOtp.user_id == user.id,
            PasswordResetOtp.is_used.is_(False),
        )
        .values(is_used=True)
    )

    otp_code = generate_otp_code()
    otp_record = PasswordResetOtp(
        user_id=user.id,
        otp_hash=hash_otp(user.id, otp_code),
        expires_at=now + timedelta(minutes=OTP_EXPIRY_MINUTES),
        is_verified=False,
        is_used=False,
        attempts=0,
    )
    db.add(otp_record)

    try:
        send_password_reset_otp_email(
            to_email=user.email,
            recipient_name=user.name,
            otp_code=otp_code,
        )
    except EmailDeliveryError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to send verification code. Please try again later.",
        )

    db.commit()


def verify_password_reset_otp(*, db: Session, email: str, otp: str) -> None:
    normalized_email = email.strip().lower()
    user = db.scalar(select(AdminUser).where(AdminUser.email == normalized_email))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code.",
        )

    otp_record = db.scalar(
        select(PasswordResetOtp)
        .where(
            PasswordResetOtp.user_id == user.id,
            PasswordResetOtp.is_used.is_(False),
        )
        .order_by(PasswordResetOtp.created_at.desc(), PasswordResetOtp.id.desc())
        .with_for_update()
        .limit(1)
    )

    if otp_record is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code.",
        )

    now = datetime.now(timezone.utc)
    if _ensure_utc(otp_record.expires_at) < now:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired. Please request a new one.",
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Maximum verification attempts exceeded. Please request a new code.",
        )

    if not verify_otp_hash(user.id, otp, otp_record.otp_hash):
        otp_record.attempts += 1
        if otp_record.attempts >= OTP_MAX_ATTEMPTS:
            otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code.",
        )

    otp_record.is_verified = True
    db.commit()


def reset_password_with_otp(
    *,
    db: Session,
    email: str,
    otp: str,
    new_password: str,
    confirm_password: str,
) -> None:
    if new_password != confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match.",
        )

    strength_errors = validate_password_strength(new_password)
    if strength_errors:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=" ".join(strength_errors),
        )

    normalized_email = email.strip().lower()
    user = db.scalar(
        select(AdminUser)
        .where(AdminUser.email == normalized_email)
        .with_for_update()
    )
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code.",
        )

    otp_record = db.scalar(
        select(PasswordResetOtp)
        .where(
            PasswordResetOtp.user_id == user.id,
            PasswordResetOtp.is_used.is_(False),
        )
        .order_by(PasswordResetOtp.created_at.desc(), PasswordResetOtp.id.desc())
        .with_for_update()
        .limit(1)
    )

    if otp_record is None or not otp_record.is_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please verify your OTP before resetting your password.",
        )

    now = datetime.now(timezone.utc)
    if _ensure_utc(otp_record.expires_at) < now:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired. Please request a new one.",
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Maximum verification attempts exceeded. Please request a new code.",
        )

    if not verify_otp_hash(user.id, otp, otp_record.otp_hash):
        otp_record.attempts += 1
        if otp_record.attempts >= OTP_MAX_ATTEMPTS:
            otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code.",
        )

    user.password_hash = hash_password(new_password)
    user.token_version += 1
    otp_record.is_used = True

    db.execute(
        update(RefreshSession)
        .where(
            RefreshSession.user_id == user.id,
            RefreshSession.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )
    db.commit()
