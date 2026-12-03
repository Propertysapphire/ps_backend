"""Business logic for Property Enquiry Management."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, joinedload

from app.models.enquiry import Enquiry
from app.models.project import Project
from app.schemas.enquiry import EnquiryCreate

logger = logging.getLogger(__name__)


def _ensure_project_exists(db: Session, project_id: int) -> None:
    """Verify that the referenced project exists."""
    exists = db.scalar(select(Project.id).where(Project.id == project_id).limit(1))
    if exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found.",
        )


def submit_enquiry(db: Session, payload: EnquiryCreate) -> Enquiry:
    """Create a new enquiry with default status 'New'."""
    if payload.project_id is not None:
        _ensure_project_exists(db, payload.project_id)

    enquiry = Enquiry(
        project_id=payload.project_id,
        customer_name=payload.customer_name,
        email=payload.email,
        phone=payload.phone,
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
            detail="Invalid enquiry data or project reference.",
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
    project_id: int | None = None,
    search: str | None = None,
) -> dict[str, Any]:
    """List enquiries with pagination, filtering, search, and eager-loaded project info."""
    filters = []
    if status_filter is not None and status_filter.strip():
        filters.append(func.lower(Enquiry.status) == status_filter.strip().lower())
    if project_id is not None:
        filters.append(Enquiry.project_id == project_id)
    if search is not None and search.strip():
        term = f"%{search.strip()}%"
        filters.append(
            or_(
                Enquiry.customer_name.ilike(term),
                Enquiry.email.ilike(term),
                Enquiry.phone.ilike(term),
            )
        )

    items_stmt = select(Enquiry).options(joinedload(Enquiry.project))
    count_stmt = select(func.count(Enquiry.id))

    if filters:
        items_stmt = items_stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    items_stmt = (
        items_stmt.order_by(Enquiry.created_at.desc(), Enquiry.id.desc())
        .offset(skip)
        .limit(limit)
    )

    items = list(db.scalars(items_stmt).unique().all())
    total = db.scalar(count_stmt) or 0

    return {
        "items": items,
        "total": total,
        "skip": skip,
        "limit": limit,
    }


def get_enquiry_by_id(db: Session, enquiry_id: int) -> Enquiry:
    """Retrieve a single enquiry by ID with related project info, or raise 404."""
    stmt = (
        select(Enquiry)
        .options(joinedload(Enquiry.project))
        .where(Enquiry.id == enquiry_id)
    )
    enquiry = db.scalars(stmt).unique().first()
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

    return get_enquiry_by_id(db, enquiry_id)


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
