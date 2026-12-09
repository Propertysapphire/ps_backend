"""FastAPI router for Testimonial CRUD endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.testimonial import (
    TestimonialCreate,
    TestimonialDeleteResponse,
    TestimonialListResponse,
    TestimonialOut,
    TestimonialUpdate,
)
from app.services import testimonial_service

router = APIRouter(prefix="/api/testimonials", tags=["Testimonials"])


@router.post("", response_model=TestimonialOut, status_code=status.HTTP_201_CREATED)
def create_testimonial_endpoint(
    payload: TestimonialCreate,
    db: Session = Depends(get_db),
) -> TestimonialOut:
    return testimonial_service.create_testimonial(db=db, payload=payload)


@router.get("", response_model=TestimonialListResponse)
def list_testimonials_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    status_filter: bool | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
) -> TestimonialListResponse:
    return testimonial_service.get_testimonials(
        db=db,
        skip=skip,
        limit=limit,
        status_filter=status_filter,
    )


@router.get("/{testimonial_id}", response_model=TestimonialOut)
def get_testimonial_endpoint(
    testimonial_id: int,
    db: Session = Depends(get_db),
) -> TestimonialOut:
    return testimonial_service.get_testimonial_by_id(db=db, testimonial_id=testimonial_id)


@router.put("/{testimonial_id}", response_model=TestimonialOut)
def update_testimonial_endpoint(
    testimonial_id: int,
    payload: TestimonialUpdate,
    db: Session = Depends(get_db),
) -> TestimonialOut:
    return testimonial_service.update_testimonial(
        db=db,
        testimonial_id=testimonial_id,
        payload=payload,
    )


@router.delete("/{testimonial_id}", response_model=TestimonialDeleteResponse)
def delete_testimonial_endpoint(
    testimonial_id: int,
    db: Session = Depends(get_db),
) -> TestimonialDeleteResponse:
    deleted_id = testimonial_service.delete_testimonial(db=db, testimonial_id=testimonial_id)
    return TestimonialDeleteResponse(
        success=True,
        message="Testimonial deleted successfully",
        deleted_id=deleted_id,
    )
