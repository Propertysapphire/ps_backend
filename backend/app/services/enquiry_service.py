"""Business logic for Property Enquiry Management."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.enquiry import Enquiry
from app.schemas.enquiry import EnquiryCreate

logger = logging.getLogger(__name__)


def submit_enquiry(db: Session, payload: EnquiryCreate) -> Enquiry:
    """Create a new enquiry with plain-text category and property name."""
    enquiry = Enquiry(
        customer_name=payload.customer_name,
        email=payload.email,
        phone=payload.phone,
        property_category=payload.property_category,
        preferred_location=payload.preferred_location,
        property_name=payload.property_name,
        message=payload.message,
        status="New",
    )
    db.add(enquiry)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid enquiry data.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while submitting enquiry")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to submit enquiry due to a database error.",
        )

    return get_enquiry_by_id(db, enquiry.id)


def get_enquiries(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    status_filter: str | None = None,
    property_name: str | None = None,
    property_category: str | None = None,
    search: str | None = None,
) -> dict[str, Any]:
    """List enquiries with pagination, filtering, search, and newest-first sorting."""
    filters = []
    if status_filter is not None and status_filter.strip():
        filters.append(func.lower(Enquiry.status) == status_filter.strip().lower())
    if property_name is not None and property_name.strip():
        filters.append(func.lower(Enquiry.property_name) == property_name.strip().lower())
    if property_category is not None and property_category.strip():
        filters.append(func.lower(Enquiry.property_category) == property_category.strip().lower())

    if search is not None and search.strip():
        term = f"%{search.strip()}%"
        filters.append(
            or_(
                Enquiry.customer_name.ilike(term),
                Enquiry.email.ilike(term),
                Enquiry.phone.ilike(term),
                Enquiry.preferred_location.ilike(term),
                Enquiry.property_name.ilike(term),
                Enquiry.property_category.ilike(term),
            )
        )

    items_stmt = select(Enquiry)
    count_stmt = select(func.count(Enquiry.id))

    if filters:
        items_stmt = items_stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    items_stmt = (
        items_stmt.order_by(Enquiry.created_at.desc(), Enquiry.id.desc())
        .offset(skip)
        .limit(limit)
    )

    items = list(db.scalars(items_stmt).all())
    total = db.scalar(count_stmt) or 0

    return {
        "items": items,
        "total": total,
        "skip": skip,
        "limit": limit,
    }


def get_enquiry_by_id(db: Session, enquiry_id: int) -> Enquiry:
    """Retrieve a single enquiry by ID, or raise 404."""
    enquiry = db.get(Enquiry, enquiry_id)
    if enquiry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Enquiry with id {enquiry_id} not found.",
        )
    return enquiry


def update_enquiry_status(
    db: Session,
    enquiry_id: int,
    new_status: str,
) -> Enquiry:
    """Update an enquiry's status and refresh updated_at."""
    enquiry = get_enquiry_by_id(db, enquiry_id)
    enquiry.status = new_status
    enquiry.updated_at = datetime.now(timezone.utc)

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while updating status for enquiry_id=%s", enquiry_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update enquiry status due to a database error.",
        )

    return get_enquiry_by_id(db, enquiry.id)


def delete_enquiry(db: Session, enquiry_id: int) -> int:
    """Delete an enquiry by ID."""
    enquiry = get_enquiry_by_id(db, enquiry_id)
    db.delete(enquiry)

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while deleting enquiry_id=%s", enquiry_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete enquiry due to a database error.",
        )

    return enquiry_id
