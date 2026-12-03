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
PHONE_ALLOWED_CHARS_REGEX = re.compile(r"^\+?[0-9\s\-().]+$")


class EnquiryCreate(BaseModel):
    project_id: int | None = Field(default=None, gt=0, description="Optional project ID; omit for general enquiry")
    customer_name: str = Field(..., min_length=1, max_length=150)
    email: str = Field(..., min_length=3, max_length=255)
    phone: str = Field(..., min_length=7, max_length=30)
    message: str | None = Field(default=None, max_length=2000)

    @field_validator("customer_name")
    @classmethod
    def validate_customer_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Customer name cannot be empty.")
        return cleaned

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
        cleaned = value.strip()
        if not PHONE_ALLOWED_CHARS_REGEX.match(cleaned):
            raise ValueError(
                "Invalid phone number format. Only digits, spaces, hyphens, parentheses, and an optional leading '+' are allowed."
            )
        digits = re.sub(r"\D", "", cleaned)
        if not (7 <= len(digits) <= 15):
            raise ValueError("Phone number must contain between 7 and 15 digits.")
        return cleaned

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


class EnquiryProjectRef(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str


class EnquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int | None = None
    customer_name: str
    email: str
    phone: str
    message: str | None = None
    status: str
    created_at: datetime
    updated_at: datetime
    project: EnquiryProjectRef | None = None


class EnquiryListResponse(BaseModel):
    items: list[EnquiryOut]
    total: int
    skip: int
    limit: int


class EnquiryDeleteResponse(BaseModel):
    success: bool = True
    message: str
    deleted_id: int
