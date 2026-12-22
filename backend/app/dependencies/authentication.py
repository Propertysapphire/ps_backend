"""FastAPI authentication dependencies with JWT validation and CSRF checks."""

import hmac
import logging

import jwt
from fastapi import Depends, HTTPException, Request, Security, status
from fastapi.security import APIKeyCookie
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.admin_user import AdminUser
from app.utils.security import ACCESS_COOKIE_NAME, CSRF_COOKIE_NAME, decode_jwt_token

logger = logging.getLogger(__name__)
_SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}

cookie_scheme = APIKeyCookie(
    name=ACCESS_COOKIE_NAME,
    auto_error=False,
    description="HTTP-only ps_access_token cookie",
)


def verify_csrf_token(request: Request) -> None:
    """Enforce double-submit CSRF validation for cookie-authenticated mutations."""
    if request.method.upper() in _SAFE_METHODS:
        return

    cookie_csrf = request.cookies.get(CSRF_COOKIE_NAME, "").strip()
    header_csrf = request.headers.get("X-CSRF-Token", "").strip()

    if not cookie_csrf or not header_csrf or not hmac.compare_digest(cookie_csrf, header_csrf):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF validation failed.",
        )


def _extract_access_token(request: Request, cookie_token: str | None) -> str:
    has_cookie = bool(cookie_token and cookie_token.strip())
    if has_cookie:
        return cookie_token.strip()

    logger.warning(
        "Auth rejected path=%s method=%s has_access_cookie=False has_csrf_cookie=%s reason=missing_access_cookie",
        request.url.path,
        request.method,
        bool(request.cookies.get(CSRF_COOKIE_NAME)),
    )
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required.",
    )


def get_current_user(
    request: Request,
    cookie_token: str | None = Security(cookie_scheme),
    db: Session = Depends(get_db),
) -> AdminUser:
    """Validate JWT access token from HTTP-only cookie, enforce CSRF on mutations, and check active user."""
    token = _extract_access_token(request, cookie_token)
    verify_csrf_token(request)

    try:
        payload = decode_jwt_token(token, expected_type="access")
    except jwt.ExpiredSignatureError:
        logger.warning(
            "Auth rejected path=%s has_access_cookie=True jwt_decoded=False failure=expired_token",
            request.url.path,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Access token expired.",
        )
    except jwt.PyJWTError as exc:
        logger.warning(
            "Auth rejected path=%s has_access_cookie=True jwt_decoded=False failure=%s",
            request.url.path,
            type(exc).__name__,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )

    try:
        user_id = int(payload.get("sub", "0"))
    except (TypeError, ValueError):
        logger.warning(
            "Auth rejected path=%s has_access_cookie=True jwt_decoded=True failure=invalid_sub",
            request.url.path,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )

    user = db.scalar(select(AdminUser).where(AdminUser.id == user_id))
    if not user:
        logger.warning(
            "Auth rejected path=%s has_access_cookie=True jwt_decoded=True failure=user_not_found",
            request.url.path,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
        )

    if not user.is_active:
        logger.warning(
            "Auth rejected path=%s has_access_cookie=True jwt_decoded=True failure=inactive_user",
            request.url.path,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is inactive.",
        )

    if user.token_version != payload.get("tv"):
        logger.warning(
            "Auth rejected path=%s has_access_cookie=True jwt_decoded=True failure=token_version_mismatch",
            request.url.path,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has been invalidated. Please log in again.",
        )

    return user
