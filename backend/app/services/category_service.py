"""Business logic for Category CRUD operations."""

import logging
import re
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.project import Project
from app.schemas.category import CategoryCreate, CategoryUpdate

logger = logging.getLogger(__name__)


def _generate_slug(name: str) -> str:
    """Generate a URL-friendly slug from a category name."""
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    slug = slug[:120].strip("-")
    if not slug:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category name must contain at least one alphanumeric character.",
        )
    return slug


def _ensure_unique_category(
    db: Session,
    name: str,
    slug: str,
    exclude_id: int | None = None,
) -> None:
    """Raise 409 Conflict if a category with the same name or slug already exists."""
    stmt = select(Category.id).where(
        or_(
            func.lower(Category.name) == name.lower(),
            Category.slug == slug,
        )
    )
    if exclude_id is not None:
        stmt = stmt.where(Category.id != exclude_id)

    existing_id = db.scalar(stmt.limit(1))
    if existing_id is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name or slug already exists.",
        )


def create_category(db: Session, payload: CategoryCreate) -> Category:
    """Create a new category with an auto-generated unique slug."""
    slug = _generate_slug(payload.name)
    _ensure_unique_category(db, payload.name, slug)

    category = Category(
        name=payload.name,
        slug=slug,
        status=payload.status,
    )
    db.add(category)

    try:
        db.commit()
        db.refresh(category)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name or slug already exists.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while creating category")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create category due to a database error.",
        )

    return category


def get_categories(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    status_filter: bool | None = None,
) -> dict[str, Any]:
    """Retrieve paginated categories sorted newest first, with optional status filter."""
    items_stmt = select(Category)
    count_stmt = select(func.count(Category.id))

    if status_filter is not None:
        items_stmt = items_stmt.where(Category.status == status_filter)
        count_stmt = count_stmt.where(Category.status == status_filter)

    items_stmt = items_stmt.order_by(Category.id.desc()).offset(skip).limit(limit)

    items = list(db.scalars(items_stmt).all())
    total = db.scalar(count_stmt) or 0

    return {
        "items": items,
        "total": total,
        "skip": skip,
        "limit": limit,
    }


def get_category_by_id(db: Session, category_id: int) -> Category:
    """Retrieve a single category by ID or raise 404."""
    category = db.get(Category, category_id)
    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Category with id {category_id} not found.",
        )
    return category


def update_category(
    db: Session,
    category_id: int,
    payload: CategoryUpdate,
) -> Category:
    """Update a category's name and/or status, regenerating slug if name changes."""
    category = get_category_by_id(db, category_id)

    if payload.name is not None and payload.name != category.name:
        new_slug = _generate_slug(payload.name)
        _ensure_unique_category(db, payload.name, new_slug, exclude_id=category_id)
        category.name = payload.name
        category.slug = new_slug

    if payload.status is not None:
        category.status = payload.status

    try:
        db.commit()
        db.refresh(category)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name or slug already exists.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while updating category_id=%s", category_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update category due to a database error.",
        )

    return category


def delete_category(db: Session, category_id: int) -> int:
    """Delete a category if it has no associated projects."""
    category = get_category_by_id(db, category_id)

    associated_project_id = db.scalar(
        select(Project.id).where(Project.category_id == category_id).limit(1)
    )
    if associated_project_id is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete category because it is associated with existing projects.",
        )

    db.delete(category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete category because it is referenced by existing records.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while deleting category_id=%s", category_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete category due to a database error.",
        )

    return category_id
