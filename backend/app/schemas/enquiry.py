"""Pydantic schemas for Property Enquiry Management APIs."""

import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

ALLOWED_ENQUIRY_STATUSES = {
    "New",
    "Contacted",
    "In Progress",
    "Closed",
    "Spam",
}

EMAIL_REGEX = re.compile(
    r"^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$"
)
INDIAN_MOBILE_REGEX = re.compile(r"^[6-9]\d{9}$")


def _strip_required(value: str, label: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{label} cannot be empty.")
    return cleaned


class EnquiryCreate(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=150)
    email: str = Field(..., min_length=3, max_length=255)
    phone: str = Field(..., min_length=10, max_length=30)
    property_category: str = Field(..., min_length=1, max_length=100)
    preferred_location: str = Field(..., min_length=1, max_length=255)
    property_name: str = Field(..., min_length=1, max_length=255)
    message: str | None = Field(default=None, max_length=2000)

    @field_validator("customer_name")
    @classmethod
    def validate_customer_name(cls, value: str) -> str:
        return _strip_required(value, "Full name")

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Invalid email address format.")
        return cleaned

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        digits = re.sub(r"\D", "", value.strip())
        if len(digits) == 12 and digits.startswith("91"):
            digits = digits[2:]
        elif len(digits) == 11 and digits.startswith("0"):
            digits = digits[1:]
        if not INDIAN_MOBILE_REGEX.match(digits):
            raise ValueError("Phone number must be a valid 10-digit Indian mobile number.")
        return digits

    @field_validator("property_category")
    @classmethod
    def validate_property_category(cls, value: str) -> str:
        return _strip_required(value, "Property category")

    @field_validator("preferred_location")
    @classmethod
    def validate_preferred_location(cls, value: str) -> str:
        return _strip_required(value, "Preferred location")

    @field_validator("property_name")
    @classmethod
    def validate_property_name(cls, value: str) -> str:
        return _strip_required(value, "Property name")

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class EnquiryStatusUpdate(BaseModel):
    status: str = Field(..., min_length=1, max_length=30)

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        cleaned = value.strip()
        for allowed in ALLOWED_ENQUIRY_STATUSES:
            if cleaned.lower() == allowed.lower():
                return allowed
        allowed_list = ", ".join(sorted(ALLOWED_ENQUIRY_STATUSES))
        raise ValueError(f"Invalid enquiry status '{value}'. Allowed values: {allowed_list}.")


class EnquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_name: str
    email: str
    phone: str
    property_category: str | None = None
    preferred_location: str | None = None
    property_name: str | None = None
    message: str | None = None
    status: str
    created_at: datetime
    updated_at: datetime


class EnquiryListResponse(BaseModel):
    items: list[EnquiryOut]
    total: int
    skip: int
    limit: int


class EnquiryDeleteResponse(BaseModel):
    success: bool = True
    message: str
    deleted_id: int
