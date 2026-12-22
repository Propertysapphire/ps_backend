"""FastAPI router for Testimonial CRUD endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.cache import make_cache_key, public_cache
from app.core.database import get_db
from app.dependencies.permissions import require_authenticated_user
from app.models.admin_user import AdminUser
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
    _: AdminUser = Depends(require_authenticated_user),
) -> TestimonialOut:
    created = testimonial_service.create_testimonial(db=db, payload=payload)
    public_cache.invalidate_prefixes("testimonials:")
    return created


@router.get("", response_model=TestimonialListResponse)
def list_testimonials_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    status_filter: bool | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
) -> TestimonialListResponse:
    cache_key = make_cache_key(
        "testimonials",
        skip=skip,
        limit=limit,
        status=status_filter,
    )

    def _load() -> TestimonialListResponse:
        result = testimonial_service.get_testimonials(
            db=db,
            skip=skip,
            limit=limit,
            status_filter=status_filter,
        )
        return TestimonialListResponse.model_validate(result)

    return public_cache.get_or_load(cache_key, _load)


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
    _: AdminUser = Depends(require_authenticated_user),
) -> TestimonialOut:
    updated = testimonial_service.update_testimonial(
        db=db,
        testimonial_id=testimonial_id,
        payload=payload,
    )
    public_cache.invalidate_prefixes("testimonials:")
    return updated


@router.delete("/{testimonial_id}", response_model=TestimonialDeleteResponse)
def delete_testimonial_endpoint(
    testimonial_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> TestimonialDeleteResponse:
    deleted_id = testimonial_service.delete_testimonial(db=db, testimonial_id=testimonial_id)
    public_cache.invalidate_prefixes("testimonials:")
    return TestimonialDeleteResponse(
        success=True,
        message="Testimonial deleted successfully",
        deleted_id=deleted_id,
    )
