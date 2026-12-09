"""Business logic for Testimonial CRUD operations."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.testimonial import Testimonial
from app.schemas.testimonial import TestimonialCreate, TestimonialUpdate

logger = logging.getLogger(__name__)


def create_testimonial(db: Session, payload: TestimonialCreate) -> Testimonial:
    testimonial = Testimonial(**payload.model_dump())
    db.add(testimonial)

    try:
        db.commit()
        db.refresh(testimonial)
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while creating testimonial")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create testimonial due to a database error.",
        )

    return testimonial


def get_testimonials(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    status_filter: bool | None = None,
) -> dict[str, Any]:
    filters = []
    if status_filter is not None:
        filters.append(Testimonial.status == status_filter)

    items_stmt = select(Testimonial)
    count_stmt = select(func.count(Testimonial.id))

    if filters:
        items_stmt = items_stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    items_stmt = items_stmt.order_by(Testimonial.id.desc()).offset(skip).limit(limit)
    items = list(db.scalars(items_stmt).all())
    total = db.scalar(count_stmt) or 0

    return {
        "items": items,
        "total": total,
        "skip": skip,
        "limit": limit,
    }


def get_testimonial_by_id(db: Session, testimonial_id: int) -> Testimonial:
    testimonial = db.get(Testimonial, testimonial_id)
    if testimonial is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Testimonial with id {testimonial_id} not found.",
        )
    return testimonial


def update_testimonial(
    db: Session,
    testimonial_id: int,
    payload: TestimonialUpdate,
) -> Testimonial:
    testimonial = get_testimonial_by_id(db, testimonial_id)
    update_data = payload.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(testimonial, field, value)

    testimonial.updated_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(testimonial)
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while updating testimonial_id=%s", testimonial_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update testimonial due to a database error.",
        )

    return testimonial


def delete_testimonial(db: Session, testimonial_id: int) -> int:
    testimonial = get_testimonial_by_id(db, testimonial_id)
    db.delete(testimonial)

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while deleting testimonial_id=%s", testimonial_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete testimonial due to a database error.",
        )

    return testimonial_id
