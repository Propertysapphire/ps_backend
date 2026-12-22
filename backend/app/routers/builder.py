"""FastAPI router for Builder CRUD endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.cache import make_cache_key, public_cache
from app.core.database import get_db
from app.dependencies.permissions import require_authenticated_user
from app.models.admin_user import AdminUser
from app.schemas.builder import (
    BuilderCreate,
    BuilderDeleteResponse,
    BuilderListResponse,
    BuilderOut,
    BuilderUpdate,
)
from app.services import builder_service

router = APIRouter(prefix="/api/builders", tags=["Builders"])


@router.post("", response_model=BuilderOut, status_code=status.HTTP_201_CREATED)
def create_builder_endpoint(
    payload: BuilderCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> BuilderOut:
    created = builder_service.create_builder(db=db, payload=payload)
    public_cache.invalidate_prefixes("builders:", "projects:")
    return created


@router.get("", response_model=BuilderListResponse)
def list_builders_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    status_filter: bool | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> BuilderListResponse:
    cache_key = make_cache_key(
        "builders",
        skip=skip,
        limit=limit,
        status=status_filter,
        search=search.strip().lower() if search else None,
    )

    def _load() -> BuilderListResponse:
        result = builder_service.get_builders(
            db=db,
            skip=skip,
            limit=limit,
            status_filter=status_filter,
            search=search,
        )
        return BuilderListResponse.model_validate(result)

    return public_cache.get_or_load(cache_key, _load)


@router.get("/{builder_id}", response_model=BuilderOut)
def get_builder_endpoint(
    builder_id: int,
    db: Session = Depends(get_db),
) -> BuilderOut:
    return builder_service.get_builder_by_id(db=db, builder_id=builder_id)


@router.put("/{builder_id}", response_model=BuilderOut)
def update_builder_endpoint(
    builder_id: int,
    payload: BuilderUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> BuilderOut:
    updated = builder_service.update_builder(db=db, builder_id=builder_id, payload=payload)
    public_cache.invalidate_prefixes("builders:", "projects:")
    return updated


@router.delete("/{builder_id}", response_model=BuilderDeleteResponse)
def delete_builder_endpoint(
    builder_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> BuilderDeleteResponse:
    deleted_id = builder_service.delete_builder(db=db, builder_id=builder_id)
    public_cache.invalidate_prefixes("builders:", "projects:")
    return BuilderDeleteResponse(
        success=True,
        message="Builder deleted successfully",
        deleted_id=deleted_id,
    )
