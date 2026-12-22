"""Interactive CLI script to securely seed the initial Property Sapphire Admin user."""

import getpass
import sys
from pathlib import Path

from email_validator import EmailNotValidError, validate_email
from sqlalchemy import func, select

# Ensure backend/ is on sys.path when executed directly
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.database import SessionLocal  # noqa: E402
from app.models.admin_user import AdminUser  # noqa: E402
from app.utils.security import hash_password, validate_password_strength  # noqa: E402


def main() -> int:
    print("=== Property Sapphire — Initial Admin Account Setup ===")

    with SessionLocal() as db:
        existing_admin_count = (
            db.scalar(
                select(func.count(AdminUser.id)).where(AdminUser.role == "admin")
            )
            or 0
        )
        if existing_admin_count > 0:
            print(
                f"Aborted: {existing_admin_count} admin account(s) already exist. "
                "Use the Admin Users dashboard to manage accounts."
            )
            return 1

        name = input("Admin Full Name: ").strip()
        if len(name) < 2:
            print("Error: Name must be at least 2 characters.")
            return 1

        raw_email = input("Admin Email: ").strip()
        try:
            validated = validate_email(raw_email, check_deliverability=False)
            email = validated.normalized.lower()
        except EmailNotValidError as exc:
            print(f"Error: Invalid email address ({exc}).")
            return 1

        duplicate = db.scalar(select(AdminUser).where(AdminUser.email == email))
        if duplicate:
            print("Error: An account with this email already exists.")
            return 1

        password = getpass.getpass("Admin Password: ")
        confirm_password = getpass.getpass("Confirm Password: ")
        if password != confirm_password:
            print("Error: Passwords do not match.")
            return 1

        strength_errors = validate_password_strength(password)
        if strength_errors:
            print("Error: Password does not meet security requirements:")
            for err in strength_errors:
                print(f"  - {err}")
            return 1

        admin_user = AdminUser(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role="admin",
            is_active=True,
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        print(f"Success: Created initial admin account '{admin_user.email}' (id={admin_user.id}).")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
