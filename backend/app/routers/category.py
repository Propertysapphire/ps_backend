"""FastAPI router for Category CRUD endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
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
) -> CategoryOut:
    """Create a new real-estate category."""
    return category_service.create_category(db=db, payload=payload)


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
    return category_service.get_categories(
        db=db,
        skip=skip,
        limit=limit,
        status_filter=status_filter,
    )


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
) -> CategoryOut:
    """Update a category's name and/or status."""
    return category_service.update_category(db=db, category_id=category_id, payload=payload)


@router.delete("/{category_id}", response_model=CategoryDeleteResponse)
def delete_category_endpoint(
    category_id: int,
    db: Session = Depends(get_db),
) -> CategoryDeleteResponse:
    """Delete a category if it has no associated projects."""
    deleted_id = category_service.delete_category(db=db, category_id=category_id)
    return CategoryDeleteResponse(
        success=True,
        message="Category deleted successfully",
        deleted_id=deleted_id,
    )
