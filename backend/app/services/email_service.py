"""Resend HTTPS Email API delivery service for Property Sapphire authentication flows."""

import html
import logging
import os

import httpx

logger = logging.getLogger(__name__)

RESEND_EMAILS_URL = "https://api.resend.com/emails"


class EmailDeliveryError(RuntimeError):
    """Raised when Resend email configuration is incomplete or delivery fails."""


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


def _sanitize_error_text(text: str, secrets_to_mask: list[str]) -> str:
    cleaned = str(text)
    for secret in secrets_to_mask:
        if secret:
            cleaned = cleaned.replace(secret, "***")
    return cleaned


def _load_resend_config() -> dict[str, str]:
    api_key = os.getenv("RESEND_API_KEY", "").strip()
    email_from = os.getenv("EMAIL_FROM", "").strip()

    missing = []
    if not api_key:
        missing.append("RESEND_API_KEY")
    if not email_from:
        missing.append("EMAIL_FROM")

    if missing:
        raise EmailDeliveryError(
            f"Email service configuration is incomplete (missing: {', '.join(missing)})."
        )

    return {
        "api_key": api_key,
        "email_from": email_from,
    }


def send_password_reset_otp_email(*, to_email: str, recipient_name: str, otp_code: str) -> None:
    """Send password-reset OTP email via Resend HTTPS API (port 443) without logging secrets."""
    cfg = _load_resend_config()
    secrets_to_mask = [cfg["api_key"], otp_code]

    payload = {
        "from": cfg["email_from"],
        "to": [to_email],
        "subject": "Property Sapphire — Password Reset OTP",
        "html": build_otp_email_html(recipient_name=recipient_name, otp_code=otp_code),
        "text": (
            f"Hello {recipient_name or 'Team Member'},\n\n"
            f"Your Property Sapphire password reset OTP is: {otp_code}\n\n"
            "This code is valid for 5 minutes. Do not share it with anyone.\n"
        ),
    }

    try:
        response = httpx.post(
            RESEND_EMAILS_URL,
            headers={
                "Authorization": f"Bearer {cfg['api_key']}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=15.0,
        )
    except httpx.HTTPError as exc:
        logger.error(
            "Resend API connection failed exc=%s detail=%s",
            type(exc).__name__,
            _sanitize_error_text(str(exc), secrets_to_mask),
        )
        raise EmailDeliveryError("Failed to connect to email delivery service.") from exc

    if response.status_code < 200 or response.status_code >= 300:
        provider_detail = ""
        try:
            err_body = response.json()
            if isinstance(err_body, dict):
                provider_detail = str(err_body.get("message") or err_body.get("name") or "")
        except Exception:
            provider_detail = response.text[:200]

        logger.error(
            "Resend API returned error status=%s detail=%s",
            response.status_code,
            _sanitize_error_text(provider_detail, secrets_to_mask),
        )
        raise EmailDeliveryError("Email provider rejected the delivery request.")
