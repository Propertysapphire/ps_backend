"""SMTP email delivery service for Property Sapphire authentication flows."""

import html
import logging
import os
import smtplib
import ssl
from email.message import EmailMessage

logger = logging.getLogger(__name__)


class EmailDeliveryError(RuntimeError):
    """Raised when SMTP configuration is incomplete or email delivery fails."""


def build_otp_email_html(*, recipient_name: str, otp_code: str) -> str:
    safe_name = html.escape(recipient_name or "Team Member")
    safe_otp = html.escape(otp_code)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Property Sapphire Password Reset OTP</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F6F2;font-family:Inter,Arial,Helvetica,sans-serif;color:#2E2219;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F6F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E5DDD3;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#4E3422;padding:24px 32px;border-bottom:3px solid #C6A15B;">
              <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E5C378;font-weight:700;">
                PROPERTY SAPPHIRE
              </p>
              <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#FFFFFF;font-weight:700;">
                Admin Password Reset Verification
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#2E2219;">
                Hello {safe_name},
              </p>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#5A4B3E;">
                We received a request to reset the password for your Property Sapphire Admin account. Use the six-digit verification code below to proceed:
              </p>
              <div style="margin:0 0 20px;padding:18px 24px;background-color:#FAF7F2;border:1px solid #D9CBB8;border-radius:10px;text-align:center;">
                <span style="display:inline-block;font-family:'Courier New',monospace;font-size:32px;font-weight:700;letter-spacing:8px;color:#4E3422;">
                  {safe_otp}
                </span>
              </div>
              <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#5A4B3E;">
                <strong>Validity:</strong> This verification code expires in <strong>5 minutes</strong> and can only be used once.
              </p>
              <div style="margin:18px 0 0;padding:14px 16px;background-color:#FFF8EB;border-left:4px solid #C6A15B;border-radius:6px;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#6E5120;">
                  <strong>Security Notice:</strong> Never share this OTP with anyone. Property Sapphire staff will never ask you for this code. If you did not request a password reset, please ignore this email or contact your system administrator immediately.
                </p>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background-color:#FAF7F2;border-top:1px solid #E5DDD3;text-align:center;">
              <p style="margin:0;font-size:11px;color:#7D6B5D;">
                &copy; Property Sapphire Admin Portal &bull; Automated Security Notification
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def _load_smtp_config() -> dict[str, str | int]:
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_port_raw = os.getenv("SMTP_PORT", "587").strip()
    smtp_user = os.getenv("SMTP_USERNAME", "").strip()
    smtp_password = os.getenv("SMTP_PASSWORD", "").strip()
    from_email = os.getenv("SMTP_FROM_EMAIL", "").strip()
    from_name = os.getenv("SMTP_FROM_NAME", "Property Sapphire").strip() or "Property Sapphire"

    missing = []
    if not smtp_host:
        missing.append("SMTP_HOST")
    if not smtp_user:
        missing.append("SMTP_USERNAME")
    if not smtp_password:
        missing.append("SMTP_PASSWORD")
    if not from_email:
        missing.append("SMTP_FROM_EMAIL")

    if missing:
        raise EmailDeliveryError(
            f"SMTP configuration is incomplete (missing: {', '.join(missing)})."
        )

    if smtp_host.lower() == "smtp.gmail.com" and "@" not in smtp_user:
        logger.error("SMTP_USERNAME is not a full email address for smtp.gmail.com.")
        raise EmailDeliveryError(
            "SMTP_USERNAME must be a full Gmail email address when using smtp.gmail.com."
        )

    try:
        smtp_port = int(smtp_port_raw)
    except ValueError as exc:
        raise EmailDeliveryError("SMTP_PORT must be a valid integer.") from exc

    return {
        "host": smtp_host,
        "port": smtp_port,
        "username": smtp_user,
        "password": smtp_password,
        "from_email": from_email,
        "from_name": from_name,
    }


def _sanitize_smtp_error(exc: Exception, secrets_to_mask: list[str]) -> str:
    text = str(exc)
    for secret in secrets_to_mask:
        if secret:
            text = text.replace(secret, "***")
    return text


def send_password_reset_otp_email(*, to_email: str, recipient_name: str, otp_code: str) -> None:
    """Send password-reset OTP email via SMTP STARTTLS/SSL without logging secrets."""
    cfg = _load_smtp_config()

    msg = EmailMessage()
    msg["Subject"] = "Property Sapphire — Password Reset OTP"
    msg["From"] = f"{cfg['from_name']} <{cfg['from_email']}>"
    msg["To"] = to_email
    msg.set_content(
        f"Hello {recipient_name or 'Team Member'},\n\n"
        f"Your Property Sapphire password reset OTP is: {otp_code}\n\n"
        "This code is valid for 5 minutes. Do not share it with anyone.\n"
    )
    msg.add_alternative(
        build_otp_email_html(recipient_name=recipient_name, otp_code=otp_code),
        subtype="html",
    )

    tls_context = ssl.create_default_context()
    stage = "connect"
    secrets_to_mask = [str(cfg["password"]), otp_code]
    try:
        if int(cfg["port"]) == 465:
            with smtplib.SMTP_SSL(
                str(cfg["host"]),
                int(cfg["port"]),
                timeout=15,
                context=tls_context,
            ) as server:
                stage = "login"
                server.login(str(cfg["username"]), str(cfg["password"]))
                stage = "send_message"
                server.send_message(msg)
        else:
            with smtplib.SMTP(str(cfg["host"]), int(cfg["port"]), timeout=15) as server:
                stage = "ehlo"
                server.ehlo()
                stage = "starttls"
                server.starttls(context=tls_context)
                stage = "ehlo_post_tls"
                server.ehlo()
                stage = "login"
                server.login(str(cfg["username"]), str(cfg["password"]))
                stage = "send_message"
                server.send_message(msg)
    except smtplib.SMTPAuthenticationError as exc:
        sanitized = _sanitize_smtp_error(exc, secrets_to_mask)
        logger.error(
            "SMTP authentication failed at stage=%s exc=%s detail=%s",
            stage,
            type(exc).__name__,
            sanitized,
        )
        raise EmailDeliveryError("SMTP authentication failed.") from exc
    except (smtplib.SMTPException, OSError) as exc:
        sanitized = _sanitize_smtp_error(exc, secrets_to_mask)
        logger.error(
            "SMTP connection or delivery failed at stage=%s exc=%s detail=%s",
            stage,
            type(exc).__name__,
            sanitized,
        )
        raise EmailDeliveryError("Failed to deliver verification email via SMTP.") from exc
