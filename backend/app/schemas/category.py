"""Pydantic schemas for Category CRUD operations."""

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _validate_non_empty_name(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("Category name cannot be empty.")
    return cleaned


class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Unique category name")
    status: bool = Field(default=True, description="Active/inactive status")

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        return _validate_non_empty_name(value)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100, description="Updated category name")
    status: bool | None = Field(default=None, description="Updated active/inactive status")

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _validate_non_empty_name(value)


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    status: bool


class CategoryListResponse(BaseModel):
    items: list[CategoryOut]
    total: int
    skip: int
    limit: int


class CategoryDeleteResponse(BaseModel):
    success: bool = True
    message: str
    deleted_id: int
