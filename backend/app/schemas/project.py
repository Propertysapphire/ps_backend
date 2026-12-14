"""Pydantic schemas for Project, ProjectDetail, and ProjectImage APIs."""

from datetime import datetime
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.schemas.builder import BuilderSummary
from app.schemas.category import CategoryOut
from app.utils.html_sanitizer import sanitize_rich_html

ALLOWED_PROJECT_STATUSES = {
    "Available",
    "Sold",
    "Reserved",
    "Upcoming",
    "Under Construction",
    "Completed",
}


def _strip_non_empty(value: str, field_label: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_label} cannot be empty.")
    return cleaned


def _validate_status(value: str) -> str:
    cleaned = value.strip()
    for allowed in ALLOWED_PROJECT_STATUSES:
        if cleaned.lower() == allowed.lower():
            return allowed
    allowed_list = ", ".join(sorted(ALLOWED_PROJECT_STATUSES))
    raise ValueError(f"Invalid status '{value}'. Allowed values: {allowed_list}.")


class ProjectDetailItem(BaseModel):
    detail_name: str = Field(..., min_length=1, max_length=150)
    detail_value: str = Field(..., min_length=1)

    @field_validator("detail_name")
    @classmethod
    def validate_detail_name(cls, value: str) -> str:
        return _strip_non_empty(value, "detail_name")

    @field_validator("detail_value")
    @classmethod
    def validate_detail_value(cls, value: str) -> str:
        return _strip_non_empty(value, "detail_value")


class ProjectDetailOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    detail_name: str
    detail_value: str


class ProjectImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    image: str
    public_id: str | None = None
    display_order: int
    created_at: datetime


class ProjectCreate(BaseModel):
    category_id: int = Field(..., gt=0)
    builder_id: int | None = Field(default=None, gt=0)
    name: str = Field(..., min_length=1, max_length=255)
    short_description: str | None = None
    description: str | None = None
    location: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, max_length=100)
    price: Decimal | None = Field(default=None, gt=0)
    price_label: str | None = Field(default=None, max_length=100)
    rera_id: str | None = Field(default=None, max_length=100)
    possession: str | None = Field(default=None, max_length=100)
    status: str = Field(default="Available", max_length=30)
    is_featured: bool = False
    project_details: list[ProjectDetailItem] = Field(default_factory=list)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        return _strip_non_empty(value, "Project name")

    @field_validator("location")
    @classmethod
    def validate_location(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str | None) -> str | None:
        return sanitize_rich_html(value)

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        return _validate_status(value)


class ProjectUpdate(BaseModel):
    category_id: int | None = Field(default=None, gt=0)
    builder_id: int | None = Field(default=None, gt=0)
    name: str | None = Field(default=None, min_length=1, max_length=255)
    short_description: str | None = None
    description: str | None = None
    location: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, max_length=100)
    price: Decimal | None = Field(default=None, gt=0)
    price_label: str | None = Field(default=None, max_length=100)
    rera_id: str | None = Field(default=None, max_length=100)
    possession: str | None = Field(default=None, max_length=100)
    status: str | None = Field(default=None, max_length=30)
    is_featured: bool | None = None
    project_details: list[ProjectDetailItem] | None = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _strip_non_empty(value, "Project name")

    @field_validator("location")
    @classmethod
    def validate_location(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str | None) -> str | None:
        return sanitize_rich_html(value)

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _validate_status(value)


class BuilderListSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    short_name: str | None = None


class ProjectListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    builder_id: int | None = None
    name: str
    slug: str
    main_image: str | None = None
    short_description: str | None = None
    location: str | None = None
    city: str | None = None
    price: Decimal | None = None
    price_label: str | None = None
    possession: str | None = None
    status: str
    is_featured: bool
    created_at: datetime
    category: CategoryOut
    builder: BuilderListSummary | None = None
    image_count: int = 0
    essential_specs: dict[str, str] = Field(default_factory=dict)


class ProjectListResponse(BaseModel):
    items: list[ProjectListItem]
    total: int
    skip: int
    limit: int
    has_more: bool = False


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    builder_id: int | None = None
    name: str
    slug: str
    main_image: str | None = None
    main_image_public_id: str | None = None
    short_description: str | None = None
    description: str | None = None
    location: str | None = None
    city: str | None = None
    price: Decimal | None = None
    price_label: str | None = None
    rera_id: str | None = None
    possession: str | None = None
    status: str
    is_featured: bool
    created_at: datetime
    updated_at: datetime
    category: CategoryOut
    builder: BuilderSummary | None = None
    images: list[ProjectImageOut] = Field(default_factory=list)
    details: list[ProjectDetailOut] = Field(default_factory=list)


class ProjectDeleteResponse(BaseModel):
    success: bool = True
    message: str
    deleted_id: int
    cloudinary_cleanup: dict[str, Any]


class ProjectImageOrderUpdate(BaseModel):
    display_order: int = Field(..., ge=0)


class ProjectMainImageUpdate(BaseModel):
    image_id: int | None = Field(default=None, gt=0, description="Existing gallery image ID belonging to this project")
    secure_url: str | None = Field(default=None, max_length=500, description="Existing Cloudinary secure_url")
    public_id: str | None = Field(default=None, max_length=255, description="Existing Cloudinary public_id")

    @model_validator(mode="after")
    def validate_source(self) -> "ProjectMainImageUpdate":
        has_image_id = self.image_id is not None
        has_cloudinary_pair = bool(self.secure_url and self.public_id)
        if not has_image_id and not has_cloudinary_pair:
            raise ValueError(
                "Provide either 'image_id' or both 'secure_url' and 'public_id' from an uploaded Cloudinary image."
            )
        return self


class ProjectImagesUploadResponse(BaseModel):
    success: bool = True
    message: str
    data: list[ProjectImageOut]
    failed: list[dict[str, Any]] | None = None


class ProjectImageDeleteResponse(BaseModel):
    success: bool = True
    message: str
    deleted_id: int
    cloudinary_cleanup: dict[str, Any]
