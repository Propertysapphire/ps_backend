"""FastAPI router for Project CRUD endpoints."""

from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.cache import make_cache_key, public_cache
from app.core.database import get_db
from app.dependencies.permissions import require_authenticated_user
from app.models.admin_user import AdminUser
from app.schemas.project import (
    ProjectCreate,
    ProjectDeleteResponse,
    ProjectListResponse,
    ProjectOut,
    ProjectUpdate,
)
from app.services import project_service

router = APIRouter(prefix="/api/projects", tags=["Projects"])


@router.post("", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project_endpoint(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> ProjectOut:
    """Create a new real estate project with dynamic details."""
    created = project_service.create_project(db=db, payload=payload)
    public_cache.invalidate_prefixes("projects:")
    return created


@router.get("", response_model=ProjectListResponse)
def list_projects_endpoint(
    skip: int = Query(default=0, ge=0, description="Number of records to skip"),
    limit: int = Query(default=20, ge=1, le=100, description="Maximum records to return"),
    category_id: int | None = Query(default=None, gt=0, description="Filter by category ID"),
    builder_id: int | None = Query(default=None, gt=0, description="Filter by builder ID"),
    location: str | None = Query(default=None, description="Filter by location or city (partial match)"),
    city: str | None = Query(default=None, description="Filter by city (partial match)"),
    min_price: Decimal | None = Query(default=None, gt=0, description="Minimum price filter"),
    max_price: Decimal | None = Query(default=None, gt=0, description="Maximum price filter"),
    status_filter: str | None = Query(default=None, alias="status", description="Filter by project status"),
    is_featured: bool | None = Query(default=None, description="Filter by featured flag"),
    search: str | None = Query(default=None, description="Search by project name, location, city, or builder"),
    sort_by: Literal["newest", "price_asc", "price_desc", "name_asc"] = Query(
        default="newest",
        description="Sort order: newest, price_asc, price_desc, or name_asc",
    ),
    db: Session = Depends(get_db),
) -> ProjectListResponse:
    """List projects with filtering, search, sorting, and pagination."""
    cache_key = make_cache_key(
        "projects",
        skip=skip,
        limit=limit,
        category_id=category_id,
        builder_id=builder_id,
        location=location.strip().lower() if location else None,
        city=city.strip().lower() if city else None,
        min_price=str(min_price) if min_price is not None else None,
        max_price=str(max_price) if max_price is not None else None,
        status=status_filter.strip().lower() if status_filter else None,
        is_featured=is_featured,
        search=search.strip().lower() if search else None,
        sort_by=sort_by,
    )

    def _load() -> ProjectListResponse:
        result = project_service.get_projects(
            db=db,
            skip=skip,
            limit=limit,
            category_id=category_id,
            builder_id=builder_id,
            location=location,
            city=city,
            min_price=min_price,
            max_price=max_price,
            status_filter=status_filter,
            is_featured=is_featured,
            search=search,
            sort_by=sort_by,
        )
        return ProjectListResponse.model_validate(result)

    return public_cache.get_or_load(cache_key, _load)


@router.get("/slug/{slug}", response_model=ProjectOut)
def get_project_by_slug_endpoint(
    slug: str,
    db: Session = Depends(get_db),
) -> ProjectOut:
    """Get complete project information by URL-friendly slug."""
    return project_service.get_project_by_slug(db=db, slug=slug)


@router.get("/{project_id}", response_model=ProjectOut)
def get_project_by_id_endpoint(
    project_id: int,
    db: Session = Depends(get_db),
) -> ProjectOut:
    """Get complete project information by ID."""
    return project_service.get_project_by_id(db=db, project_id=project_id)


@router.put("/{project_id}", response_model=ProjectOut)
def update_project_endpoint(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> ProjectOut:
    """Update a project's fields and/or details."""
    updated = project_service.update_project(db=db, project_id=project_id, payload=payload)
    public_cache.invalidate_prefixes("projects:")
    return updated


@router.delete("/{project_id}", response_model=ProjectDeleteResponse)
async def delete_project_endpoint(
    project_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> ProjectDeleteResponse:
    """Delete a project, its database relations, and its Cloudinary assets."""
    result = await project_service.delete_project(db=db, project_id=project_id)
    public_cache.invalidate_prefixes("projects:")
    failed = result["cloudinary_cleanup"]["failed"]
    message = (
        "Project deleted; some Cloudinary assets failed cleanup and require retry."
        if failed
        else "Project and associated Cloudinary images deleted successfully."
    )
    return ProjectDeleteResponse(
        success=True,
        message=message,
        deleted_id=result["deleted_id"],
        cloudinary_cleanup=result["cloudinary_cleanup"],
    )
