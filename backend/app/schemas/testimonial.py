"""Pydantic schemas for Testimonial CRUD operations."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _strip_required(value: str, label: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{label} cannot be empty.")
    return cleaned


class TestimonialBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    role: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=120)
    property_category: str | None = Field(default=None, max_length=100)
    project_name: str | None = Field(default=None, max_length=200)
    rating: int = Field(default=5, ge=1, le=5)
    avatar: str | None = Field(default=None, max_length=10)
    image: str | None = Field(default=None, max_length=500)
    quote: str = Field(..., min_length=1)
    verified: bool = True
    display_date: str | None = Field(default=None, max_length=60)
    status: bool = True

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        return _strip_required(value, "Customer name")

    @field_validator("quote")
    @classmethod
    def validate_quote(cls, value: str) -> str:
        return _strip_required(value, "Quote")


class TestimonialCreate(TestimonialBase):
    pass


class TestimonialUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    role: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=120)
    property_category: str | None = Field(default=None, max_length=100)
    project_name: str | None = Field(default=None, max_length=200)
    rating: int | None = Field(default=None, ge=1, le=5)
    avatar: str | None = Field(default=None, max_length=10)
    image: str | None = Field(default=None, max_length=500)
    quote: str | None = Field(default=None, min_length=1)
    verified: bool | None = None
    display_date: str | None = Field(default=None, max_length=60)
    status: bool | None = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _strip_required(value, "Customer name")

    @field_validator("quote")
    @classmethod
    def validate_quote(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _strip_required(value, "Quote")


class TestimonialOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    role: str | None = None
    location: str | None = None
    property_category: str | None = None
    project_name: str | None = None
    rating: int
    avatar: str | None = None
    image: str | None = None
    quote: str
    verified: bool
    display_date: str | None = None
    status: bool
    created_at: datetime
    updated_at: datetime


class TestimonialListResponse(BaseModel):
    items: list[TestimonialOut]
    total: int
    skip: int
    limit: int


class TestimonialDeleteResponse(BaseModel):
    success: bool = True
    message: str
    deleted_id: int
