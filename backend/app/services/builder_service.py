"""Business logic for Builder CRUD operations."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.builder import Builder
from app.schemas.builder import BuilderCreate, BuilderUpdate

logger = logging.getLogger(__name__)


def _ensure_unique_builder(
    db: Session,
    name: str,
    exclude_id: int | None = None,
) -> None:
    stmt = select(Builder.id).where(func.lower(Builder.name) == name.lower())
    if exclude_id is not None:
        stmt = stmt.where(Builder.id != exclude_id)

    if db.scalar(stmt.limit(1)) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A builder with this name already exists.",
        )


def create_builder(db: Session, payload: BuilderCreate) -> Builder:
    _ensure_unique_builder(db, payload.name)
    builder = Builder(**payload.model_dump())
    db.add(builder)

    try:
        db.commit()
        db.refresh(builder)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A builder with this name already exists.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while creating builder")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create builder due to a database error.",
        )

    return builder


def get_builders(
    db: Session,
    skip: int = 0,
    limit: int = 50,
    status_filter: bool | None = None,
    search: str | None = None,
) -> dict[str, Any]:
    filters = []
    if status_filter is not None:
        filters.append(Builder.status == status_filter)
    if search is not None and search.strip():
        filters.append(Builder.name.ilike(f"%{search.strip()}%"))

    items_stmt = select(Builder)
    count_stmt = select(func.count(Builder.id))

    if filters:
        items_stmt = items_stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    items_stmt = items_stmt.order_by(Builder.id.asc()).offset(skip).limit(limit)
    items = list(db.scalars(items_stmt).all())
    total = db.scalar(count_stmt) or 0

    return {
        "items": items,
        "total": total,
        "skip": skip,
        "limit": limit,
    }


def get_builder_by_id(db: Session, builder_id: int) -> Builder:
    builder = db.get(Builder, builder_id)
    if builder is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Builder with id {builder_id} not found.",
        )
    return builder


def update_builder(
    db: Session,
    builder_id: int,
    payload: BuilderUpdate,
) -> Builder:
    builder = get_builder_by_id(db, builder_id)
    update_data = payload.model_dump(exclude_unset=True)

    if "name" in update_data and update_data["name"] is not None:
        if update_data["name"].lower() != builder.name.lower():
            _ensure_unique_builder(db, update_data["name"], exclude_id=builder_id)

    for field, value in update_data.items():
        setattr(builder, field, value)

    builder.updated_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(builder)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A builder with this name already exists.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while updating builder_id=%s", builder_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update builder due to a database error.",
        )

    return builder


def delete_builder(db: Session, builder_id: int) -> int:
    builder = get_builder_by_id(db, builder_id)
    db.delete(builder)

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while deleting builder_id=%s", builder_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete builder due to a database error.",
        )

    return builder_id
