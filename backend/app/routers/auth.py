"""FastAPI router for authentication, token refresh, logout, and password reset."""

import logging

from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.authentication import get_current_user, verify_csrf_token
from app.models.admin_user import AdminUser
from app.schemas.auth import (
    AuthSessionResponse,
    AuthUserOut,
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    ResetPasswordRequest,
    VerifyOtpRequest,
)
from app.services import auth_service, otp_service
from app.utils.rate_limiter import get_client_ip, rate_limiter
from app.utils.security import (
    CSRF_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    _cookie_settings,
    clear_auth_cookies,
    set_auth_cookies,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login", response_model=AuthSessionResponse)
def login_endpoint(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthSessionResponse:
    client_ip = get_client_ip(request)
    normalized_email = payload.email.strip().lower()
    rate_limiter.check(
        f"login:ip:{client_ip}",
        limit=20,
        window_seconds=300,
        detail="Too many login attempts. Please try again in a few minutes.",
    )
    rate_limiter.check(
        f"login:email:{normalized_email}",
        limit=10,
        window_seconds=300,
        detail="Too many login attempts for this account. Please try again later.",
    )

    user = auth_service.authenticate_user(
        db=db,
        email=normalized_email,
        password=payload.password,
    )
    access_token, refresh_token, csrf_token = auth_service.issue_session_tokens(
        db=db,
        user=user,
    )
    set_auth_cookies(
        response,
        access_token=access_token,
        refresh_token=refresh_token,
        csrf_token=csrf_token,
    )
    cookie_cfg = _cookie_settings()
    logger.info(
        "Login succeeded user_id=%s role=%s cookie_secure=%s cookie_samesite=%s cookie_domain_set=%s",
        user.id,
        user.role,
        cookie_cfg["secure"],
        cookie_cfg["samesite"],
        bool(cookie_cfg["domain"]),
    )
    response.headers["Cache-Control"] = "no-store"
    return AuthSessionResponse(
        user=AuthUserOut.model_validate(user),
        csrf_token=csrf_token,
    )


@router.post("/refresh", response_model=AuthSessionResponse)
def refresh_endpoint(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthSessionResponse:
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME, "").strip()
    if raw_refresh:
        verify_csrf_token(request)

    if not raw_refresh:
        logger.warning(
            "Refresh rejected has_refresh_cookie=False has_csrf_cookie=%s reason=missing_refresh_cookie",
            bool(request.cookies.get(CSRF_COOKIE_NAME)),
        )
        clear_auth_cookies(response)
        from fastapi import HTTPException

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh session missing.",
        )

    user, access_token, new_refresh, csrf_token = auth_service.rotate_refresh_token(
        db=db,
        raw_refresh_token=raw_refresh,
    )
    set_auth_cookies(
        response,
        access_token=access_token,
        refresh_token=new_refresh,
        csrf_token=csrf_token,
    )
    response.headers["Cache-Control"] = "no-store"
    return AuthSessionResponse(
        user=AuthUserOut.model_validate(user),
        csrf_token=csrf_token,
    )


@router.post("/logout", response_model=MessageResponse)
def logout_endpoint(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> MessageResponse:
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME, "").strip()
    if raw_refresh:
        verify_csrf_token(request)
    auth_service.revoke_refresh_token(db=db, raw_refresh_token=raw_refresh)
    clear_auth_cookies(response)
    response.headers["Cache-Control"] = "no-store"
    return MessageResponse(success=True, message="Logged out successfully.")


@router.get("/me", response_model=AuthSessionResponse)
def me_endpoint(
    request: Request,
    response: Response,
    current_user: AdminUser = Depends(get_current_user),
) -> AuthSessionResponse:
    csrf_token = request.cookies.get(CSRF_COOKIE_NAME, "").strip()
    response.headers["Cache-Control"] = "no-store"
    return AuthSessionResponse(
        user=AuthUserOut.model_validate(current_user),
        csrf_token=csrf_token,
    )


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password_endpoint(
    payload: ForgotPasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> MessageResponse:
    client_ip = get_client_ip(request)
    normalized_email = payload.email.strip().lower()

    rate_limiter.check(
        f"otp-req:ip:{client_ip}",
        limit=10,
        window_seconds=900,
        detail="Too many password reset requests. Please try again later.",
    )
    rate_limiter.check(
        f"otp-cooldown:{normalized_email}",
        limit=1,
        window_seconds=otp_service.OTP_RESEND_COOLDOWN_SECONDS,
        detail="Please wait 60 seconds before requesting another verification code.",
    )

    otp_service.request_password_reset_otp(
        db=db,
        email=normalized_email,
    )
    return MessageResponse(
        success=True,
        message="A 6-digit verification code has been sent to your registered email address.",
    )


@router.post("/verify-otp", response_model=MessageResponse)
def verify_otp_endpoint(
    payload: VerifyOtpRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> MessageResponse:
    client_ip = get_client_ip(request)
    normalized_email = payload.email.strip().lower()

    rate_limiter.check(
        f"otp-verify:ip:{client_ip}",
        limit=15,
        window_seconds=900,
        detail="Too many verification attempts. Please try again later.",
    )
    rate_limiter.check(
        f"otp-verify:email:{normalized_email}",
        limit=10,
        window_seconds=900,
        detail="Too many verification attempts. Please request a new code.",
    )

    otp_service.verify_password_reset_otp(
        db=db,
        email=normalized_email,
        otp=payload.otp,
    )
    return MessageResponse(success=True, message="OTP verified successfully.")


@router.post("/reset-password", response_model=MessageResponse)
def reset_password_endpoint(
    payload: ResetPasswordRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> MessageResponse:
    client_ip = get_client_ip(request)
    rate_limiter.check(
        f"otp-reset:ip:{client_ip}",
        limit=10,
        window_seconds=900,
        detail="Too many password reset attempts. Please try again later.",
    )

    otp_service.reset_password_with_otp(
        db=db,
        email=payload.email,
        otp=payload.otp,
        new_password=payload.new_password,
        confirm_password=payload.confirm_password,
    )
    clear_auth_cookies(response)
    return MessageResponse(
        success=True,
        message="Password reset successfully. Please sign in with your new password.",
    )
