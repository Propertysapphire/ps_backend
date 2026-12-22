"""FastAPI router for Category CRUD endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.cache import make_cache_key, public_cache
from app.core.database import get_db
from app.dependencies.permissions import require_authenticated_user
from app.models.admin_user import AdminUser
from app.schemas.category import (
    CategoryCreate,
    CategoryDeleteResponse,
    CategoryListResponse,
    CategoryOut,
    CategoryUpdate,
)
from app.services import category_service

router = APIRouter(prefix="/api/categories", tags=["Categories"])


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category_endpoint(
    payload: CategoryCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> CategoryOut:
    """Create a new real-estate category."""
    created = category_service.create_category(db=db, payload=payload)
    public_cache.invalidate_prefixes("categories:", "projects:")
    return created


@router.get("", response_model=CategoryListResponse)
def list_categories_endpoint(
    skip: int = Query(default=0, ge=0, description="Number of records to skip"),
    limit: int = Query(default=20, ge=1, le=100, description="Maximum records to return"),
    status_filter: bool | None = Query(
        default=None,
        alias="status",
        description="Filter categories by active/inactive status",
    ),
    db: Session = Depends(get_db),
) -> CategoryListResponse:
    """List categories with pagination, optional status filtering, and total count."""
    cache_key = make_cache_key(
        "categories",
        skip=skip,
        limit=limit,
        status=status_filter,
    )

    def _load() -> CategoryListResponse:
        result = category_service.get_categories(
            db=db,
            skip=skip,
            limit=limit,
            status_filter=status_filter,
        )
        return CategoryListResponse.model_validate(result)

    return public_cache.get_or_load(cache_key, _load)


@router.get("/{category_id}", response_model=CategoryOut)
def get_category_endpoint(
    category_id: int,
    db: Session = Depends(get_db),
) -> CategoryOut:
    """Get a single category by ID."""
    return category_service.get_category_by_id(db=db, category_id=category_id)


@router.put("/{category_id}", response_model=CategoryOut)
def update_category_endpoint(
    category_id: int,
    payload: CategoryUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> CategoryOut:
    """Update a category's name and/or status."""
    updated = category_service.update_category(db=db, category_id=category_id, payload=payload)
    public_cache.invalidate_prefixes("categories:", "projects:")
    return updated


@router.delete("/{category_id}", response_model=CategoryDeleteResponse)
def delete_category_endpoint(
    category_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> CategoryDeleteResponse:
    """Delete a category if it has no associated projects."""
    deleted_id = category_service.delete_category(db=db, category_id=category_id)
    public_cache.invalidate_prefixes("categories:", "projects:")
    return CategoryDeleteResponse(
        success=True,
        message="Category deleted successfully",
        deleted_id=deleted_id,
    )
