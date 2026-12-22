"""Cryptographic, password, JWT, and cookie security helpers."""

import hashlib
import hmac
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from fastapi import Response

ACCESS_COOKIE_NAME = "ps_access_token"
REFRESH_COOKIE_NAME = "ps_refresh_token"
CSRF_COOKIE_NAME = "ps_csrf_token"

_password_hasher = PasswordHasher()

_UPPERCASE_RE = re.compile(r"[A-Z]")
_LOWERCASE_RE = re.compile(r"[a-z]")
_DIGIT_RE = re.compile(r"\d")
_SPECIAL_RE = re.compile(r"[^A-Za-z0-9]")


def get_jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET_KEY", "").strip()
    if not secret:
        raise RuntimeError("JWT_SECRET_KEY environment variable is not configured.")
    return secret


def get_jwt_algorithm() -> str:
    return os.getenv("JWT_ALGORITHM", "HS256").strip() or "HS256"


def get_access_token_expire_minutes() -> int:
    try:
        return max(1, int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "15")))
    except ValueError:
        return 15


def get_refresh_token_expire_days() -> int:
    try:
        return max(1, int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7")))
    except ValueError:
        return 7


def validate_password_strength(password: str) -> list[str]:
    """Return a list of password policy violation messages (empty if valid)."""
    errors: list[str] = []
    if len(password) < 8:
        errors.append("Password must be at least 8 characters long.")
    if not _UPPERCASE_RE.search(password):
        errors.append("Password must include at least one uppercase letter.")
    if not _LOWERCASE_RE.search(password):
        errors.append("Password must include at least one lowercase letter.")
    if not _DIGIT_RE.search(password):
        errors.append("Password must include at least one number.")
    if not _SPECIAL_RE.search(password):
        errors.append("Password must include at least one special character.")
    return errors


def hash_password(password: str) -> str:
    return _password_hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _password_hasher.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def generate_otp_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_otp(user_id: int, otp: str) -> str:
    secret = get_jwt_secret().encode("utf-8")
    msg = f"{user_id}:{otp.strip()}".encode("utf-8")
    return hmac.new(secret, msg, hashlib.sha256).hexdigest()


def verify_otp_hash(user_id: int, otp: str, expected_hash: str) -> bool:
    computed = hash_otp(user_id, otp)
    return hmac.compare_digest(computed, expected_hash)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def generate_csrf_token() -> str:
    return secrets.token_urlsafe(32)


def create_access_token(
    *,
    user_id: int,
    email: str,
    role: str,
    token_version: int,
) -> str:
    now = datetime.now(timezone.utc)
    expires = now + timedelta(minutes=get_access_token_expire_minutes())
    payload: dict[str, Any] = {
        "sub": str(user_id),
        "email": email,
        "role": role,
        "tv": token_version,
        "type": "access",
        "jti": secrets.token_hex(16),
        "iat": int(now.timestamp()),
        "exp": int(expires.timestamp()),
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=get_jwt_algorithm())


def create_refresh_token(
    *,
    user_id: int,
    token_version: int,
    jti: str | None = None,
) -> tuple[str, str, datetime]:
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=get_refresh_token_expire_days())
    token_jti = jti or secrets.token_hex(16)
    payload: dict[str, Any] = {
        "sub": str(user_id),
        "tv": token_version,
        "type": "refresh",
        "jti": token_jti,
        "iat": int(now.timestamp()),
        "exp": int(expires.timestamp()),
    }
    encoded = jwt.encode(payload, get_jwt_secret(), algorithm=get_jwt_algorithm())
    return encoded, token_jti, expires


def decode_jwt_token(token: str, expected_type: str) -> dict[str, Any]:
    payload = jwt.decode(
        token,
        get_jwt_secret(),
        algorithms=[get_jwt_algorithm()],
        options={"require": ["sub", "exp", "iat", "type", "jti"]},
    )
    if payload.get("type") != expected_type:
        raise jwt.InvalidTokenError("Invalid token type.")
    return payload


def _is_production_runtime() -> bool:
    env = os.getenv("ENVIRONMENT", "").strip().lower()
    if env in {"production", "prod"}:
        return True
    if os.getenv("RENDER", "").strip().lower() in {"true", "1", "yes"}:
        return True
    if os.getenv("RENDER_EXTERNAL_URL", "").strip().lower().startswith("https://"):
        return True
    return False


def _cookie_settings() -> dict[str, Any]:
    is_prod = _is_production_runtime()
    secure_raw = os.getenv("COOKIE_SECURE", "").strip().lower()
    if secure_raw in {"true", "1", "yes"}:
        secure = True
    elif secure_raw in {"false", "0", "no"} and not is_prod:
        secure = False
    else:
        secure = is_prod

    default_samesite = "none" if secure else "lax"
    samesite = os.getenv("COOKIE_SAMESITE", default_samesite).strip().lower()
    if samesite not in {"lax", "strict", "none"}:
        samesite = default_samesite
    if secure and is_prod and samesite != "none":
        samesite = "none"
    if samesite == "none" and not secure:
        # Browsers reject SameSite=None without Secure on non-HTTPS
        samesite = "lax"

    domain = os.getenv("COOKIE_DOMAIN", "").strip() or None
    return {"secure": secure, "samesite": samesite, "domain": domain}


def set_auth_cookies(
    response: Response,
    *,
    access_token: str,
    refresh_token: str,
    csrf_token: str,
) -> None:
    cfg = _cookie_settings()
    access_max_age = get_access_token_expire_minutes() * 60
    refresh_max_age = get_refresh_token_expire_days() * 86400

    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=True,
        max_age=access_max_age,
        expires=access_max_age,
        path="/",
        secure=cfg["secure"],
        samesite=cfg["samesite"],
        domain=cfg["domain"],
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        max_age=refresh_max_age,
        expires=refresh_max_age,
        path="/api/auth",
        secure=cfg["secure"],
        samesite=cfg["samesite"],
        domain=cfg["domain"],
    )
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        httponly=False,
        max_age=refresh_max_age,
        expires=refresh_max_age,
        path="/",
        secure=cfg["secure"],
        samesite=cfg["samesite"],
        domain=cfg["domain"],
    )


def clear_auth_cookies(response: Response) -> None:
    cfg = _cookie_settings()
    response.delete_cookie(
        key=ACCESS_COOKIE_NAME,
        path="/",
        secure=cfg["secure"],
        samesite=cfg["samesite"],
        domain=cfg["domain"],
    )
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path="/api/auth",
        secure=cfg["secure"],
        samesite=cfg["samesite"],
        domain=cfg["domain"],
    )
    response.delete_cookie(
        key=CSRF_COOKIE_NAME,
        path="/",
        secure=cfg["secure"],
        samesite=cfg["samesite"],
        domain=cfg["domain"],
    )
