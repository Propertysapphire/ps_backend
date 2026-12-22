"""FastAPI router for Property Enquiry Management endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.permissions import require_admin
from app.models.admin_user import AdminUser
from app.schemas.enquiry import (
    EnquiryCreate,
    EnquiryDeleteResponse,
    EnquiryListResponse,
    EnquiryOut,
    EnquiryStatusUpdate,
)
from app.services import enquiry_service

router = APIRouter(prefix="/api/enquiries", tags=["Enquiries"])


@router.post("", response_model=EnquiryOut, status_code=status.HTTP_201_CREATED)
def submit_enquiry_endpoint(
    payload: EnquiryCreate,
    db: Session = Depends(get_db),
) -> EnquiryOut:
    """Submit a new property enquiry or general enquiry."""
    return enquiry_service.submit_enquiry(db=db, payload=payload)


@router.get("", response_model=EnquiryListResponse)
def list_enquiries_endpoint(
    skip: int = Query(default=0, ge=0, description="Number of records to skip"),
    limit: int = Query(default=20, ge=1, le=100, description="Maximum records to return"),
    status_filter: str | None = Query(default=None, alias="status", description="Filter by enquiry status"),
    property_name: str | None = Query(default=None, description="Filter by property name"),
    property_category: str | None = Query(default=None, description="Filter by property category"),
    search: str | None = Query(default=None, description="Search by customer name, email, phone, property name, or location"),
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_admin),
) -> EnquiryListResponse:
    """List enquiries with pagination, filtering, search, and newest-first sorting."""
    return enquiry_service.get_enquiries(
        db=db,
        skip=skip,
        limit=limit,
        status_filter=status_filter,
        property_name=property_name,
        property_category=property_category,
        search=search,
    )


@router.get("/{enquiry_id}", response_model=EnquiryOut)
def get_enquiry_endpoint(
    enquiry_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_admin),
) -> EnquiryOut:
    """Get complete enquiry details by ID."""
    return enquiry_service.get_enquiry_by_id(db=db, enquiry_id=enquiry_id)


@router.patch("/{enquiry_id}/status", response_model=EnquiryOut)
def update_enquiry_status_endpoint(
    enquiry_id: int,
    payload: EnquiryStatusUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_admin),
) -> EnquiryOut:
    """Update the status of an enquiry."""
    return enquiry_service.update_enquiry_status(
        db=db,
        enquiry_id=enquiry_id,
        new_status=payload.status,
    )


@router.delete("/{enquiry_id}", response_model=EnquiryDeleteResponse)
def delete_enquiry_endpoint(
    enquiry_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_admin),
) -> EnquiryDeleteResponse:
    """Delete an enquiry by ID."""
    deleted_id = enquiry_service.delete_enquiry(db=db, enquiry_id=enquiry_id)
    return EnquiryDeleteResponse(
        success=True,
        message="Enquiry deleted successfully",
        deleted_id=deleted_id,
    )
