"""Business logic for Project CRUD operations."""

from __future__ import annotations

import logging
import re
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any, Literal

from fastapi import HTTPException, status
from sqlalchemy import and_, func, or_, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, joinedload, load_only, selectinload

from app.models.builder import Builder
from app.models.category import Category
from app.models.project import Project
from app.models.project_detail import ProjectDetail
from app.models.project_image import ProjectImage
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.services import cloudinary_service

logger = logging.getLogger(__name__)


def _generate_slug(name: str) -> str:
    """Generate a URL-friendly slug from a project name."""
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    slug = slug[:255].strip("-")
    if not slug:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project name must contain at least one alphanumeric character.",
        )
    return slug


def _ensure_category_exists(db: Session, category_id: int) -> None:
    """Verify that the referenced category exists."""
    exists = db.scalar(select(Category.id).where(Category.id == category_id).limit(1))
    if exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Category with id {category_id} not found.",
        )


def _ensure_builder_exists(db: Session, builder_id: int) -> None:
    """Verify that the referenced builder exists."""
    exists = db.scalar(select(Builder.id).where(Builder.id == builder_id).limit(1))
    if exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Builder with id {builder_id} not found.",
        )


def _ensure_unique_project(
    db: Session,
    name: str,
    slug: str,
    exclude_id: int | None = None,
) -> None:
    """Raise 409 Conflict if a project with the same name or slug already exists."""
    stmt = select(Project.id).where(
        or_(
            func.lower(Project.name) == name.lower(),
            Project.slug == slug,
        )
    )
    if exclude_id is not None:
        stmt = stmt.where(Project.id != exclude_id)

    if db.scalar(stmt.limit(1)) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A project with this name or slug already exists.",
        )


_CARD_SPEC_KEYS = {
    "configurations",
    "area",
    "super built-up area",
    "plot area",
    "built-up area",
    "available floor area",
    "available area",
    "parking",
    "parking availability",
    "available sizes",
    "plot sizes",
    "approvals",
    "statutory approvals",
    "amenities",
    "key highlights",
    "facilities",
}
_HIGHLIGHT_SPEC_KEYS = {"amenities", "key highlights", "facilities"}


def _extract_essential_specs(details: list[ProjectDetail]) -> dict[str, str]:
    """Extract only card-relevant specification keys for lightweight list responses."""
    specs: dict[str, str] = {}
    for item in details:
        key = (item.detail_name or "").strip().lower()
        val = (item.detail_value or "").strip()
        if not key or not val or key not in _CARD_SPEC_KEYS:
            continue
        if key in _HIGHLIGHT_SPEC_KEYS:
            top_items = [part.strip() for part in val.split(",") if part.strip()][:3]
            if top_items:
                specs[key] = ", ".join(top_items)
        else:
            specs[key] = val
    return specs


def _load_full_project_query():
    """Return a select(Project) query with category, builder, images, and details eager-loaded."""
    return select(Project).options(
        joinedload(Project.category),
        joinedload(Project.builder),
        selectinload(Project.images),
        selectinload(Project.details),
    )


def _sort_project_images(project: Project) -> Project:
    """Sort eager-loaded project images by display_order, then id."""
    project.images.sort(key=lambda img: (img.display_order, img.id))
    return project


def create_project(db: Session, payload: ProjectCreate) -> Project:
    """Create a new project along with its dynamic project details."""
    _ensure_category_exists(db, payload.category_id)
    if payload.builder_id is not None:
        _ensure_builder_exists(db, payload.builder_id)
    slug = _generate_slug(payload.name)
    _ensure_unique_project(db, payload.name, slug)

    project = Project(
        category_id=payload.category_id,
        builder_id=payload.builder_id,
        name=payload.name,
        slug=slug,
        short_description=payload.short_description,
        description=payload.description,
        location=payload.location,
        city=payload.city,
        price=payload.price,
        price_label=payload.price_label,
        rera_id=payload.rera_id,
        possession=payload.possession,
        status=payload.status,
        is_featured=payload.is_featured,
    )

    for detail in payload.project_details:
        project.details.append(
            ProjectDetail(
                detail_name=detail.detail_name,
                detail_value=detail.detail_value,
            )
        )

    db.add(project)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A project with this name or slug already exists.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while creating project")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create project due to a database error.",
        )

    return get_project_by_id(db, project.id)


def get_projects(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    category_id: int | None = None,
    builder_id: int | None = None,
    location: str | None = None,
    city: str | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    status_filter: str | None = None,
    is_featured: bool | None = None,
    search: str | None = None,
    sort_by: Literal["newest", "price_asc", "price_desc", "name_asc"] = "newest",
) -> dict[str, Any]:
    """List projects with filtering, search, sorting, and pagination."""
    filters = []
    if category_id is not None:
        filters.append(Project.category_id == category_id)
    if builder_id is not None:
        filters.append(Project.builder_id == builder_id)
    if location is not None and location.strip():
        loc_term = f"%{location.strip()}%"
        filters.append(or_(Project.location.ilike(loc_term), Project.city.ilike(loc_term)))
    if city is not None and city.strip():
        filters.append(Project.city.ilike(f"%{city.strip()}%"))
    if min_price is not None:
        filters.append(Project.price >= min_price)
    if max_price is not None:
        filters.append(Project.price <= max_price)
    if status_filter is not None and status_filter.strip():
        filters.append(func.lower(Project.status) == status_filter.strip().lower())
    if is_featured is not None:
        filters.append(Project.is_featured == is_featured)

    has_search = search is not None and bool(search.strip())
    if has_search:
        search_term = f"%{search.strip()}%"
        filters.append(
            or_(
                Project.name.ilike(search_term),
                Project.location.ilike(search_term),
                Project.city.ilike(search_term),
                Builder.name.ilike(search_term),
            )
        )

    items_stmt = select(Project).options(
        load_only(
            Project.id,
            Project.category_id,
            Project.builder_id,
            Project.name,
            Project.slug,
            Project.main_image,
            Project.short_description,
            Project.location,
            Project.city,
            Project.price,
            Project.price_label,
            Project.possession,
            Project.status,
            Project.is_featured,
            Project.created_at,
        ),
        joinedload(Project.category),
        joinedload(Project.builder).load_only(
            Builder.id,
            Builder.name,
            Builder.short_name,
        ),
        selectinload(Project.details).load_only(
            ProjectDetail.id,
            ProjectDetail.project_id,
            ProjectDetail.detail_name,
            ProjectDetail.detail_value,
        ),
    )
    count_stmt = select(func.count(Project.id))

    if has_search:
        items_stmt = items_stmt.outerjoin(Project.builder)
        count_stmt = count_stmt.outerjoin(Project.builder)

    if filters:
        items_stmt = items_stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    if sort_by == "price_asc":
        items_stmt = items_stmt.order_by(Project.price.asc().nulls_last(), Project.id.desc())
    elif sort_by == "price_desc":
        items_stmt = items_stmt.order_by(Project.price.desc().nulls_last(), Project.id.desc())
    elif sort_by == "name_asc":
        items_stmt = items_stmt.order_by(Project.name.asc(), Project.id.desc())
    else:
        items_stmt = items_stmt.order_by(Project.created_at.desc(), Project.id.desc())

    items_stmt = items_stmt.offset(skip).limit(limit)

    items = list(db.scalars(items_stmt).unique().all())
    image_counts: dict[int, int] = {}
    if items:
        project_ids = [item.id for item in items]
        counts_stmt = (
            select(Project.id, func.count(ProjectImage.id))
            .outerjoin(
                ProjectImage,
                and_(
                    ProjectImage.project_id == Project.id,
                    or_(Project.main_image.is_(None), ProjectImage.image != Project.main_image),
                ),
            )
            .where(Project.id.in_(project_ids))
            .group_by(Project.id)
        )
        image_counts = dict(db.execute(counts_stmt).all())

    for item in items:
        item.essential_specs = _extract_essential_specs(item.details)
        extra_gallery = image_counts.get(item.id, 0)
        item.image_count = (1 if item.main_image else 0) + extra_gallery

    if skip == 0 and len(items) < limit:
        total = len(items)
    else:
        total = db.scalar(count_stmt) or 0

    return {
        "items": items,
        "total": total,
        "skip": skip,
        "limit": limit,
        "has_more": (skip + len(items)) < total,
    }


def get_project_by_id(db: Session, project_id: int) -> Project:
    """Retrieve complete project details by ID or raise 404."""
    stmt = _load_full_project_query().where(Project.id == project_id)
    project = db.scalars(stmt).unique().first()
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found.",
        )
    return _sort_project_images(project)


def get_project_by_slug(db: Session, slug: str) -> Project:
    """Retrieve complete project details by slug or raise 404."""
    stmt = _load_full_project_query().where(Project.slug == slug)
    project = db.scalars(stmt).unique().first()
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with slug '{slug}' not found.",
        )
    return _sort_project_images(project)


def update_project(
    db: Session,
    project_id: int,
    payload: ProjectUpdate,
) -> Project:
    """Update supplied project fields and optionally replace project details."""
    project = get_project_by_id(db, project_id)
    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        return project

    if "category_id" in update_data and update_data["category_id"] is not None:
        _ensure_category_exists(db, update_data["category_id"])
        project.category_id = update_data["category_id"]

    if "builder_id" in update_data:
        if update_data["builder_id"] is not None:
            _ensure_builder_exists(db, update_data["builder_id"])
        project.builder_id = update_data["builder_id"]

    if "name" in update_data and update_data["name"] is not None:
        new_name = update_data["name"]
        if new_name != project.name:
            new_slug = _generate_slug(new_name)
            _ensure_unique_project(db, new_name, new_slug, exclude_id=project_id)
            project.name = new_name
            project.slug = new_slug

    for field in (
        "short_description",
        "description",
        "location",
        "city",
        "price",
        "price_label",
        "rera_id",
        "possession",
        "status",
        "is_featured",
    ):
        if field in update_data:
            setattr(project, field, update_data[field])

    if "project_details" in update_data and payload.project_details is not None:
        project.details.clear()
        for detail in payload.project_details:
            project.details.append(
                ProjectDetail(
                    detail_name=detail.detail_name,
                    detail_value=detail.detail_value,
                )
            )

    project.updated_at = datetime.now(timezone.utc)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A project with this name or slug already exists.",
        )
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while updating project_id=%s", project_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update project due to a database error.",
        )

    return get_project_by_id(db, project_id)


async def delete_project(db: Session, project_id: int) -> dict[str, Any]:
    """Delete a project, cascade its DB children, and clean up Cloudinary assets."""
    stmt = (
        select(Project)
        .options(selectinload(Project.images))
        .where(Project.id == project_id)
    )
    project = db.scalars(stmt).unique().first()
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found.",
        )

    public_ids: list[str] = []
    if project.main_image_public_id:
        public_ids.append(project.main_image_public_id)
    for img in project.images:
        if img.public_id:
            public_ids.append(img.public_id)

    # Deduplicate while preserving order (e.g., if main_image_public_id is also a gallery image).
    unique_public_ids = list(dict.fromkeys(public_ids))

    db.delete(project)
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error while deleting project_id=%s", project_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete project due to a database error.",
        )

    deleted_assets: list[str] = []
    failed_assets: list[dict[str, Any]] = []

    for pid in unique_public_ids:
        try:
            await cloudinary_service.delete_image(pid)
            deleted_assets.append(pid)
        except HTTPException as exc:
            logger.error("Cloudinary cleanup failed for public_id=%s: %s", pid, exc.detail)
            failed_assets.append({"public_id": pid, "error": exc.detail})
        except Exception:
            logger.exception("Unexpected Cloudinary cleanup error for public_id=%s", pid)
            failed_assets.append({"public_id": pid, "error": "Unexpected Cloudinary cleanup error."})

    return {
        "deleted_id": project_id,
        "cloudinary_cleanup": {
            "deleted": deleted_assets,
            "failed": failed_assets,
        },
    }
