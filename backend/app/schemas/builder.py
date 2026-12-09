"""Pydantic schemas for Builder CRUD operations."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _strip_required_name(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("Builder name cannot be empty.")
    return cleaned


class BuilderBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    short_name: str | None = Field(default=None, max_length=100)
    established: str | None = Field(default=None, max_length=20)
    headquarters: str | None = Field(default=None, max_length=120)
    badge: str | None = Field(default=None, max_length=150)
    tagline: str | None = Field(default=None, max_length=255)
    color: str | None = Field(default=None, max_length=30)
    accent: str | None = Field(default=None, max_length=30)
    notable_projects: str | None = None
    status: bool = True

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        return _strip_required_name(value)


class BuilderCreate(BuilderBase):
    pass


class BuilderUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    short_name: str | None = Field(default=None, max_length=100)
    established: str | None = Field(default=None, max_length=20)
    headquarters: str | None = Field(default=None, max_length=120)
    badge: str | None = Field(default=None, max_length=150)
    tagline: str | None = Field(default=None, max_length=255)
    color: str | None = Field(default=None, max_length=30)
    accent: str | None = Field(default=None, max_length=30)
    notable_projects: str | None = None
    status: bool | None = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _strip_required_name(value)


class BuilderSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    short_name: str | None = None
    established: str | None = None
    headquarters: str | None = None
    badge: str | None = None
    tagline: str | None = None
    color: str | None = None
    accent: str | None = None
    notable_projects: str | None = None


class BuilderOut(BuilderSummary):
    status: bool
    created_at: datetime
    updated_at: datetime


class BuilderListResponse(BaseModel):
    items: list[BuilderOut]
    total: int
    skip: int
    limit: int


class BuilderDeleteResponse(BaseModel):
    success: bool = True
    message: str
    deleted_id: int
