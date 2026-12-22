"""Comprehensive pytest suite for Property Sapphire Admin Auth, OTP, and RBAC."""

import os
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ["JWT_SECRET_KEY"] = "test-jwt-secret-key-for-property-sapphire-auth-suite-2026"
os.environ["JWT_ALGORITHM"] = "HS256"
os.environ["ACCESS_TOKEN_EXPIRE_MINUTES"] = "15"
os.environ["REFRESH_TOKEN_EXPIRE_DAYS"] = "7"
os.environ["COOKIE_SECURE"] = "false"
os.environ["COOKIE_SAMESITE"] = "lax"

from app.core.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models.admin_user import AdminUser  # noqa: E402
from app.models.password_reset_otp import PasswordResetOtp  # noqa: E402
from app.services import otp_service  # noqa: E402
from app.utils.rate_limiter import rate_limiter  # noqa: E402
from app.utils.security import create_access_token, hash_password  # noqa: E402


@pytest.fixture()
def test_env(monkeypatch):
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    rate_limiter.reset()

    sent_emails = []

    def fake_send_otp_email(*, to_email: str, recipient_name: str, otp_code: str) -> None:
        sent_emails.append(
            {"to_email": to_email, "recipient_name": recipient_name, "otp_code": otp_code}
        )

    monkeypatch.setattr(otp_service, "send_password_reset_otp_email", fake_send_otp_email)

    with TestingSessionLocal() as db:
        admin = AdminUser(
            name="Primary Admin",
            email="admin@propertysapphire.com",
            password_hash=hash_password("Admin@12345"),
            role="admin",
            is_active=True,
        )
        supervisor = AdminUser(
            name="Site Supervisor",
            email="supervisor@propertysapphire.com",
            password_hash=hash_password("Super@12345"),
            role="supervisor",
            is_active=True,
        )
        inactive = AdminUser(
            name="Inactive User",
            email="inactive@propertysapphire.com",
            password_hash=hash_password("Inactive@123"),
            role="supervisor",
            is_active=False,
        )
        db.add_all([admin, supervisor, inactive])
        db.commit()

    client = TestClient(app)
    yield client, TestingSessionLocal, sent_emails

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


def test_login_roles_invalid_and_inactive(test_env):
    client, _, _ = test_env

    # Admin login
    res = client.post(
        "/api/auth/login",
        json={"email": "admin@propertysapphire.com", "password": "Admin@12345"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["user"]["role"] == "admin"
    assert "csrf_token" in body
    assert "ps_access_token" in res.cookies
    assert "ps_refresh_token" in res.cookies

    # /api/auth/me works with cookie
    me_res = client.get("/api/auth/me")
    assert me_res.status_code == 200
    assert me_res.json()["user"]["email"] == "admin@propertysapphire.com"

    # Incorrect password
    bad_res = client.post(
        "/api/auth/login",
        json={"email": "admin@propertysapphire.com", "password": "WrongPassword!1"},
    )
    assert bad_res.status_code == 401

    # Inactive account
    inactive_res = client.post(
        "/api/auth/login",
        json={"email": "inactive@propertysapphire.com", "password": "Inactive@123"},
    )
    assert inactive_res.status_code == 403


def test_refresh_rotation_and_logout_revocation(test_env):
    client, _, _ = test_env

    login_res = client.post(
        "/api/auth/login",
        json={"email": "admin@propertysapphire.com", "password": "Admin@12345"},
    )
    assert login_res.status_code == 200
    csrf = login_res.json()["csrf_token"]
    old_refresh = client.cookies.get("ps_refresh_token")

    # CSRF required on /refresh
    no_csrf_res = client.post("/api/auth/refresh")
    assert no_csrf_res.status_code == 403

    # Valid refresh rotates token
    ref_res = client.post("/api/auth/refresh", headers={"X-CSRF-Token": csrf})
    assert ref_res.status_code == 200
    new_csrf = ref_res.json()["csrf_token"]
    new_refresh = client.cookies.get("ps_refresh_token")
    assert new_refresh and new_refresh != old_refresh

    # Logout revokes current refresh session
    logout_res = client.post("/api/auth/logout", headers={"X-CSRF-Token": new_csrf})
    assert logout_res.status_code == 200

    # Refresh after logout fails
    after_logout = client.post("/api/auth/refresh", headers={"X-CSRF-Token": new_csrf})
    assert after_logout.status_code == 401


def test_forgot_password_otp_cooldown_attempts_expiry_and_reset(test_env):
    client, SessionLocal, sent_emails = test_env

    # Unregistered email is rejected with 404 and does not create OTP or send email
    unknown_res = client.post(
        "/api/auth/forgot-password",
        json={"email": "nobody@propertysapphire.com"},
    )
    assert unknown_res.status_code == 404
    assert unknown_res.json()["detail"] == "No authorized account found with this email address."
    assert len(sent_emails) == 0

    # Inactive account is rejected with 403 and does not create OTP or send email
    inactive_res = client.post(
        "/api/auth/forgot-password",
        json={"email": "inactive@propertysapphire.com"},
    )
    assert inactive_res.status_code == 403
    assert len(sent_emails) == 0

    with SessionLocal() as db:
        assert len(db.scalars(select(PasswordResetOtp)).all()) == 0

    # Active admin email succeeds
    admin_res = client.post(
        "/api/auth/forgot-password",
        json={"email": "  ADMIN@propertysapphire.com  "},
    )
    assert admin_res.status_code == 200
    assert len(sent_emails) == 1

    # Active supervisor email sends OTP
    ok_res = client.post(
        "/api/auth/forgot-password",
        json={"email": "supervisor@propertysapphire.com"},
    )
    assert ok_res.status_code == 200
    assert len(sent_emails) == 2
    otp_code = sent_emails[-1]["otp_code"]
    assert len(otp_code) == 6

    # 60s resend cooldown enforced
    cooldown_res = client.post(
        "/api/auth/forgot-password",
        json={"email": "supervisor@propertysapphire.com"},
    )
    assert cooldown_res.status_code == 429

    # Wrong OTP increments attempts up to 5
    for _ in range(4):
        wrong_res = client.post(
            "/api/auth/verify-otp",
            json={"email": "supervisor@propertysapphire.com", "otp": "000000"},
        )
        assert wrong_res.status_code == 400

    fifth_wrong = client.post(
        "/api/auth/verify-otp",
        json={"email": "supervisor@propertysapphire.com", "otp": "000000"},
    )
    assert fifth_wrong.status_code == 400

    # 6th attempt finds OTP invalidated
    after_max = client.post(
        "/api/auth/verify-otp",
        json={"email": "supervisor@propertysapphire.com", "otp": otp_code},
    )
    assert after_max.status_code == 400

    # Issue a fresh OTP directly after clearing rate limiter for testing expiry + success
    rate_limiter.reset()
    with SessionLocal() as db:
        user = db.scalar(
            select(AdminUser).where(AdminUser.email == "supervisor@propertysapphire.com")
        )
        otp_row = db.scalar(
            select(PasswordResetOtp)
            .where(PasswordResetOtp.user_id == user.id)
            .order_by(PasswordResetOtp.id.desc())
        )
        otp_row.created_at = datetime.now(timezone.utc) - timedelta(minutes=2)
        db.commit()

    ok_res_2 = client.post(
        "/api/auth/forgot-password",
        json={"email": "supervisor@propertysapphire.com"},
    )
    assert ok_res_2.status_code == 200
    fresh_otp = sent_emails[-1]["otp_code"]

    # Verify correct OTP
    verify_ok = client.post(
        "/api/auth/verify-otp",
        json={"email": "supervisor@propertysapphire.com", "otp": fresh_otp},
    )
    assert verify_ok.status_code == 200

    # Reset password
    reset_ok = client.post(
        "/api/auth/reset-password",
        json={
            "email": "supervisor@propertysapphire.com",
            "otp": fresh_otp,
            "new_password": "NewSuper@2026",
            "confirm_password": "NewSuper@2026",
        },
    )
    assert reset_ok.status_code == 200

    # Old password rejected, new password accepted
    old_login = client.post(
        "/api/auth/login",
        json={"email": "supervisor@propertysapphire.com", "password": "Super@12345"},
    )
    assert old_login.status_code == 401

    new_login = client.post(
        "/api/auth/login",
        json={"email": "supervisor@propertysapphire.com", "password": "NewSuper@2026"},
    )
    assert new_login.status_code == 200

    # Reuse of same OTP fails
    reuse_res = client.post(
        "/api/auth/reset-password",
        json={
            "email": "supervisor@propertysapphire.com",
            "otp": fresh_otp,
            "new_password": "Another@2026",
            "confirm_password": "Another@2026",
        },
    )
    assert reuse_res.status_code == 400


def test_rbac_enquiries_users_and_public_endpoints(test_env):
    client, SessionLocal, _ = test_env

    # Public endpoints remain accessible without auth
    assert client.get("/health").status_code == 200
    assert client.get("/api/projects").status_code == 200
    assert client.get("/api/categories").status_code == 200
    assert client.get("/api/builders").status_code == 200
    assert client.get("/api/testimonials").status_code == 200
    pub_enq = client.post(
        "/api/enquiries",
        json={"customer_name": "Public Lead", "phone": "9876543210"},
    )
    assert pub_enq.status_code == 201
    enquiry_id = pub_enq.json()["id"]

    # Unauthenticated access to admin-only / management endpoints is rejected with 401
    assert client.get("/api/enquiries").status_code == 401
    assert client.get("/api/auth/users").status_code == 401
    assert client.get("/api/dashboard/stats").status_code == 401

    # Supervisor cookie JWT access
    with SessionLocal() as db:
        sup = db.scalar(
            select(AdminUser).where(AdminUser.email == "supervisor@propertysapphire.com")
        )
        sup_jwt = create_access_token(
            user_id=sup.id,
            email=sup.email,
            role=sup.role,
            token_version=sup.token_version,
        )

    sup_cookies = {"ps_access_token": sup_jwt, "ps_csrf_token": "sup-csrf"}
    sup_headers = {"X-CSRF-Token": "sup-csrf"}
    assert client.get("/api/dashboard/stats", cookies=sup_cookies).status_code == 200
    assert client.get("/api/enquiries", cookies=sup_cookies).status_code == 403
    assert (
        client.patch(
            f"/api/enquiries/{enquiry_id}/status",
            json={"status": "Contacted"},
            cookies=sup_cookies,
            headers=sup_headers,
        ).status_code
        == 403
    )
    assert client.get("/api/auth/users", cookies=sup_cookies).status_code == 403

    # Admin login can access enquiries and user management
    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@propertysapphire.com", "password": "Admin@12345"},
    )
    assert admin_login.status_code == 200
    admin_id = admin_login.json()["user"]["id"]
    csrf = admin_login.json()["csrf_token"]

    assert client.get("/api/enquiries").status_code == 200
    assert client.get("/api/auth/users").status_code == 200

    # Admin cannot deactivate own account
    self_deact = client.patch(
        f"/api/auth/users/{admin_id}/status",
        json={"is_active": False},
        headers={"X-CSRF-Token": csrf},
    )
    assert self_deact.status_code == 400

    # Admin can create a new supervisor
    create_sup = client.post(
        "/api/auth/users",
        json={
            "name": "Second Supervisor",
            "email": "sup2@propertysapphire.com",
            "password": "SupTwo@2026",
            "role": "supervisor",
        },
        headers={"X-CSRF-Token": csrf},
    )
    assert create_sup.status_code == 201
    assert create_sup.json()["role"] == "supervisor"


def test_otp_not_committed_when_smtp_fails(test_env, monkeypatch):
    client, SessionLocal, _ = test_env

    def failing_send(**kwargs):
        raise otp_service.EmailDeliveryError("SMTP configuration is incomplete.")

    monkeypatch.setattr(otp_service, "send_password_reset_otp_email", failing_send)

    res = client.post(
        "/api/auth/forgot-password",
        json={"email": "admin@propertysapphire.com"},
    )
    assert res.status_code == 503
    assert res.json()["detail"] == "Unable to send verification code. Please try again later."

    with SessionLocal() as db:
        otps = db.scalars(select(PasswordResetOtp)).all()
        assert len(otps) == 0


def test_all_admin_routers_auth_and_role_matrix(test_env):
    client, SessionLocal, _ = test_env

    import jwt
    from datetime import datetime, timedelta, timezone
    from app.utils.security import get_jwt_algorithm, get_jwt_secret

    with SessionLocal() as db:
        admin = db.scalar(select(AdminUser).where(AdminUser.email == "admin@propertysapphire.com"))
        sup = db.scalar(select(AdminUser).where(AdminUser.email == "supervisor@propertysapphire.com"))
        inactive = db.scalar(select(AdminUser).where(AdminUser.email == "inactive@propertysapphire.com"))

        admin_jwt = create_access_token(
            user_id=admin.id,
            email=admin.email,
            role=admin.role,
            token_version=admin.token_version,
        )
        sup_jwt = create_access_token(
            user_id=sup.id,
            email=sup.email,
            role=sup.role,
            token_version=sup.token_version,
        )
        inactive_jwt = create_access_token(
            user_id=inactive.id,
            email=inactive.email,
            role=inactive.role,
            token_version=inactive.token_version,
        )
        expired_jwt = jwt.encode(
            {
                "sub": str(admin.id),
                "email": admin.email,
                "role": admin.role,
                "tv": admin.token_version,
                "type": "access",
                "jti": "expired-jti",
                "iat": int((datetime.now(timezone.utc) - timedelta(hours=2)).timestamp()),
                "exp": int((datetime.now(timezone.utc) - timedelta(hours=1)).timestamp()),
            },
            get_jwt_secret(),
            algorithm=get_jwt_algorithm(),
        )

    csrf_token = "test-csrf-token"
    admin_cookies = {"ps_access_token": admin_jwt, "ps_csrf_token": csrf_token}
    sup_cookies = {"ps_access_token": sup_jwt, "ps_csrf_token": csrf_token}
    inactive_cookies = {"ps_access_token": inactive_jwt, "ps_csrf_token": csrf_token}
    invalid_cookies = {"ps_access_token": "invalid.jwt.token", "ps_csrf_token": csrf_token}
    expired_cookies = {"ps_access_token": expired_jwt, "ps_csrf_token": csrf_token}
    csrf_headers = {"X-CSRF-Token": csrf_token}

    # 1. Unauthenticated / invalid / expired / inactive checks across protected admin endpoints
    protected_requests = [
        ("GET", "/api/dashboard/stats", None),
        ("POST", "/api/builders", {"name": "Apex Builders", "slug": "apex-builders"}),
        ("PUT", "/api/builders/9999", {"name": "Updated"}),
        ("DELETE", "/api/builders/9999", None),
        ("POST", "/api/categories", {"name": "Luxury Homes", "slug": "luxury-homes", "status": True}),
        ("PUT", "/api/categories/9999", {"name": "Updated"}),
        ("DELETE", "/api/categories/9999", None),
        ("POST", "/api/projects", {"name": "Test"}),
        ("PUT", "/api/projects/9999", {"name": "Updated"}),
        ("DELETE", "/api/projects/9999", None),
        ("POST", "/api/projects/9999/images", None),
        ("PUT", "/api/projects/9999/images/1/order", {"display_order": 1}),
        ("DELETE", "/api/projects/9999/images/1", None),
        ("PUT", "/api/projects/9999/main-image", {"image_url": "https://example.com/a.jpg"}),
        ("POST", "/api/testimonials", {"name": "Client", "quote": "Great!"}),
        ("PUT", "/api/testimonials/9999", {"name": "Client 2"}),
        ("DELETE", "/api/testimonials/9999", None),
        ("DELETE", "/api/uploads/image?public_id=test", None),
        ("GET", "/api/enquiries", None),
        ("GET", "/api/enquiries/9999", None),
        ("PATCH", "/api/enquiries/9999/status", {"status": "Contacted"}),
        ("DELETE", "/api/enquiries/9999", None),
        ("GET", "/api/auth/users", None),
        ("POST", "/api/auth/users", {"name": "X", "email": "x@x.com", "password": "Password@1"}),
        ("PUT", "/api/auth/users/9999", {"name": "Y"}),
        ("PATCH", "/api/auth/users/9999/status", {"is_active": False}),
    ]

    for method, path, payload in protected_requests:
        kwargs = {"json": payload} if payload is not None else {}
        assert client.request(method, path, **kwargs).status_code == 401
        assert client.request(method, path, cookies=invalid_cookies, headers=csrf_headers, **kwargs).status_code == 401
        assert client.request(method, path, cookies=expired_cookies, headers=csrf_headers, **kwargs).status_code == 401
        assert client.request(method, path, cookies=inactive_cookies, headers=csrf_headers, **kwargs).status_code == 401

    # 2. Supervisor & Admin can use common admin CRUD
    assert client.get("/api/dashboard/stats", cookies=admin_cookies).status_code == 200
    assert client.get("/api/dashboard/stats", cookies=sup_cookies).status_code == 200

    sup_cat = client.post(
        "/api/categories",
        json={"name": "Supervisor Cat", "slug": "supervisor-cat", "status": True},
        cookies=sup_cookies,
        headers=csrf_headers,
    )
    assert sup_cat.status_code == 201
    cat_id = sup_cat.json()["id"]
    assert client.put(f"/api/categories/{cat_id}", json={"name": "Supervisor Cat 2"}, cookies=sup_cookies, headers=csrf_headers).status_code == 200
    assert client.delete(f"/api/categories/{cat_id}", cookies=sup_cookies, headers=csrf_headers).status_code == 200

    # 3. Supervisor is strictly forbidden (403) on Enquiries & Admin Users
    assert client.get("/api/enquiries", cookies=sup_cookies).status_code == 403
    assert client.get("/api/enquiries/1", cookies=sup_cookies).status_code == 403
    assert client.patch("/api/enquiries/1/status", json={"status": "Closed"}, cookies=sup_cookies, headers=csrf_headers).status_code == 403
    assert client.delete("/api/enquiries/1", cookies=sup_cookies, headers=csrf_headers).status_code == 403
    assert client.get("/api/auth/users", cookies=sup_cookies).status_code == 403
    assert client.post("/api/auth/users", json={"name": "X", "email": "x@x.com", "password": "Password@1"}, cookies=sup_cookies, headers=csrf_headers).status_code == 403

    # 4. Admin can access Enquiries & Admin Users
    assert client.get("/api/enquiries", cookies=admin_cookies).status_code == 200
    assert client.get("/api/auth/users", cookies=admin_cookies).status_code == 200

    # 5. Swagger OpenAPI registers ONLY APIKeyCookie (ps_access_token)
    openapi = client.get("/openapi.json").json()
    schemes = openapi.get("components", {}).get("securitySchemes", {})
    assert list(schemes.keys()) == ["APIKeyCookie"]
    assert schemes["APIKeyCookie"]["in"] == "cookie"
    assert schemes["APIKeyCookie"]["name"] == "ps_access_token"

    # 6. Public website endpoints remain accessible without JWT
    assert client.get("/api/projects").status_code == 200
    assert client.get("/api/categories").status_code == 200
    assert client.get("/api/builders").status_code == 200
    assert client.get("/api/testimonials").status_code == 200
    assert client.post("/api/enquiries", json={"customer_name": "Public User", "phone": "9876543210"}).status_code == 201


def test_resend_email_service_and_forgot_password_integration(test_env, monkeypatch):
    client, SessionLocal, _ = test_env
    from app.services import email_service

    # Undo the fake_send_otp_email fixture monkeypatch to test real email_service -> httpx.post
    monkeypatch.setattr(
        otp_service,
        "send_password_reset_otp_email",
        email_service.send_password_reset_otp_email,
    )
    monkeypatch.setenv("RESEND_API_KEY", "re_test_key_12345")
    monkeypatch.setenv("EMAIL_FROM", "Property Sapphire <noreply@propertysapphire.com>")

    captured_requests = []

    class FakeResponse:
        def __init__(self, status_code, body):
            self.status_code = status_code
            self._body = body
            self.text = str(body)

        def json(self):
            return self._body

    def fake_httpx_post(url, headers=None, json=None, timeout=None):
        captured_requests.append({"url": url, "headers": headers, "json": json})
        return FakeResponse(200, {"id": "email_123"})

    monkeypatch.setattr(email_service.httpx, "post", fake_httpx_post)

    ok_res = client.post(
        "/api/auth/forgot-password",
        json={"email": "admin@propertysapphire.com"},
    )
    assert ok_res.status_code == 200
    assert len(captured_requests) == 1
    assert captured_requests[0]["url"] == "https://api.resend.com/emails"
    assert captured_requests[0]["headers"]["Authorization"] == "Bearer re_test_key_12345"
    assert captured_requests[0]["json"]["from"] == "Property Sapphire <noreply@propertysapphire.com>"
    assert captured_requests[0]["json"]["to"] == ["admin@propertysapphire.com"]

    # Simulate Resend 403 unverified sender error -> 503 and no OTP committed for supervisor
    rate_limiter.reset()

    def failing_httpx_post(url, headers=None, json=None, timeout=None):
        return FakeResponse(403, {"message": "Domain not verified"})

    monkeypatch.setattr(email_service.httpx, "post", failing_httpx_post)
    err_res = client.post(
        "/api/auth/forgot-password",
        json={"email": "supervisor@propertysapphire.com"},
    )
    assert err_res.status_code == 503

    with SessionLocal() as db:
        sup = db.scalar(
            select(AdminUser).where(AdminUser.email == "supervisor@propertysapphire.com")
        )
        sup_otps = db.scalars(
            select(PasswordResetOtp).where(PasswordResetOtp.user_id == sup.id)
        ).all()
        assert len(sup_otps) == 0


def test_production_cookie_attributes_on_render(test_env, monkeypatch):
    client, _, _ = test_env
    monkeypatch.setenv("RENDER", "true")
    monkeypatch.delenv("COOKIE_SECURE", raising=False)
    monkeypatch.delenv("COOKIE_SAMESITE", raising=False)

    login_res = client.post(
        "/api/auth/login",
        json={"email": "admin@propertysapphire.com", "password": "Admin@12345"},
    )
    assert login_res.status_code == 200
    set_cookies = login_res.headers.get_list("set-cookie")
    assert len(set_cookies) == 3

    access_cookie = next(c for c in set_cookies if c.startswith("ps_access_token="))
    refresh_cookie = next(c for c in set_cookies if c.startswith("ps_refresh_token="))
    csrf_cookie = next(c for c in set_cookies if c.startswith("ps_csrf_token="))

    assert "HttpOnly" in access_cookie
    assert "Secure" in access_cookie
    assert "SameSite=none" in access_cookie
    assert "Path=/" in access_cookie

    assert "HttpOnly" in refresh_cookie
    assert "Secure" in refresh_cookie
    assert "SameSite=none" in refresh_cookie
    assert "Path=/api/auth" in refresh_cookie

    assert "HttpOnly" not in csrf_cookie
    assert "Secure" in csrf_cookie
    assert "SameSite=none" in csrf_cookie
    assert "Path=/" in csrf_cookie

    csrf = login_res.json()["csrf_token"]
    logout_res = client.post("/api/auth/logout", headers={"X-CSRF-Token": csrf})
    assert logout_res.status_code == 200
    cleared = logout_res.headers.get_list("set-cookie")
    assert any(c.startswith("ps_access_token=") and "Secure" in c and "SameSite=none" in c and "Path=/" in c for c in cleared)
    assert any(c.startswith("ps_refresh_token=") and "Secure" in c and "SameSite=none" in c and "Path=/api/auth" in c for c in cleared)
