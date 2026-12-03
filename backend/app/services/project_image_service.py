"""Business logic for Project gallery image and main image management."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.project import Project
from app.models.project_image import ProjectImage
from app.schemas.project import ProjectMainImageUpdate
from app.services import cloudinary_service, project_service

logger = logging.getLogger(__name__)


def _ensure_project_exists(db: Session, project_id: int) -> Project:
    """Return the project or raise 404."""
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found.",
        )
    return project


def _get_project_image(db: Session, project_id: int, image_id: int) -> ProjectImage:
    """Return a gallery image belonging to project_id or raise 404."""
    stmt = select(ProjectImage).where(
        ProjectImage.id == image_id,
        ProjectImage.project_id == project_id,
    )
    image = db.scalar(stmt)
    if image is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Image with id {image_id} not found for project {project_id}.",
        )
    return image


async def add_gallery_images(
    db: Session,
    project_id: int,
    files: list[UploadFile],
) -> dict[str, Any]:
    """Upload gallery images to Cloudinary and persist their metadata in PostgreSQL."""
    _ensure_project_exists(db, project_id)

    upload_result = await cloudinary_service.upload_multiple_images(
        files=files,
        folder="real-estate/projects/gallery",
        preset="gallery",
    )
    uploaded_items = upload_result["uploaded"]
    failed_items = upload_result["failed"]

    current_max_order = db.scalar(
        select(func.max(ProjectImage.display_order)).where(
            ProjectImage.project_id == project_id
        )
    )
    next_order = (current_max_order + 1) if current_max_order is not None else 0

    created_records: list[ProjectImage] = []
    for idx, item in enumerate(uploaded_items):
        record = ProjectImage(
            project_id=project_id,
            image=item["secure_url"],
            public_id=item["public_id"],
            display_order=next_order + idx,
        )
        db.add(record)
        created_records.append(record)

    try:
        db.commit()
        for record in created_records:
            db.refresh(record)
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error saving gallery images for project_id=%s", project_id)
        # Clean up newly uploaded Cloudinary assets to avoid orphans.
        for item in uploaded_items:
            try:
                await cloudinary_service.delete_image(item["public_id"])
            except Exception:
                logger.exception(
                    "Failed to roll back Cloudinary image public_id=%s",
                    item["public_id"],
                )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to save gallery images due to a database error.",
        )

    return {
        "records": created_records,
        "failed": failed_items,
    }


def get_gallery_images(db: Session, project_id: int) -> list[ProjectImage]:
    """List all gallery images for a project ordered by display_order."""
    _ensure_project_exists(db, project_id)
    stmt = (
        select(ProjectImage)
        .where(ProjectImage.project_id == project_id)
        .order_by(ProjectImage.display_order.asc(), ProjectImage.id.asc())
    )
    return list(db.scalars(stmt).all())


async def delete_gallery_image(
    db: Session,
    project_id: int,
    image_id: int,
) -> dict[str, Any]:
    """Delete a gallery image from PostgreSQL and clean up its Cloudinary asset."""
    project = _ensure_project_exists(db, project_id)
    image = _get_project_image(db, project_id, image_id)
    public_id = image.public_id

    if (public_id and project.main_image_public_id == public_id) or (
        project.main_image == image.image
    ):
        project.main_image = None
        project.main_image_public_id = None
        project.updated_at = datetime.now(timezone.utc)

    db.delete(image)
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception(
            "Database error deleting gallery image_id=%s project_id=%s",
            image_id,
            project_id,
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete gallery image due to a database error.",
        )

    cleanup_result: dict[str, Any] = {
        "public_id": public_id,
        "status": "skipped_no_public_id",
    }
    if public_id:
        try:
            await cloudinary_service.delete_image(public_id)
            cleanup_result = {"public_id": public_id, "status": "deleted"}
        except HTTPException as exc:
            logger.error(
                "Cloudinary cleanup failed for public_id=%s: %s",
                public_id,
                exc.detail,
            )
            cleanup_result = {
                "public_id": public_id,
                "status": "failed",
                "error": exc.detail,
            }
        except Exception:
            logger.exception(
                "Unexpected Cloudinary cleanup error for public_id=%s",
                public_id,
            )
            cleanup_result = {
                "public_id": public_id,
                "status": "failed",
                "error": "Unexpected Cloudinary cleanup error.",
            }

    return {
        "deleted_id": image_id,
        "cloudinary_cleanup": cleanup_result,
    }


def update_image_order(
    db: Session,
    project_id: int,
    image_id: int,
    display_order: int,
) -> ProjectImage:
    """Update the display order of a project gallery image."""
    _ensure_project_exists(db, project_id)
    image = _get_project_image(db, project_id, image_id)
    image.display_order = display_order

    try:
        db.commit()
        db.refresh(image)
    except SQLAlchemyError:
        db.rollback()
        logger.exception(
            "Database error updating image order image_id=%s project_id=%s",
            image_id,
            project_id,
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update image display order due to a database error.",
        )

    return image


def set_main_image(
    db: Session,
    project_id: int,
    payload: ProjectMainImageUpdate,
) -> Project:
    """Set a project's main image from an existing gallery image or uploaded Cloudinary asset."""
    project = _ensure_project_exists(db, project_id)

    if payload.image_id is not None:
        gallery_image = _get_project_image(db, project_id, payload.image_id)
        project.main_image = gallery_image.image
        project.main_image_public_id = gallery_image.public_id
    else:
        project.main_image = (payload.secure_url or "").strip()
        project.main_image_public_id = (payload.public_id or "").strip()

    project.updated_at = datetime.now(timezone.utc)

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Database error setting main image for project_id=%s", project_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to set project main image due to a database error.",
        )

    return project_service.get_project_by_id(db, project_id)
