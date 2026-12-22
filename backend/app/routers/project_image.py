"""FastAPI router for Project gallery image and main image management."""

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.cache import public_cache
from app.core.database import get_db
from app.dependencies.permissions import require_authenticated_user
from app.models.admin_user import AdminUser
from app.schemas.project import (
    ProjectImageDeleteResponse,
    ProjectImageOrderUpdate,
    ProjectImageOut,
    ProjectImagesUploadResponse,
    ProjectMainImageUpdate,
    ProjectOut,
)
from app.services import project_image_service

router = APIRouter(prefix="/api/projects", tags=["Project Images"])


@router.post("/{project_id}/images", response_model=ProjectImagesUploadResponse)
async def add_project_gallery_images(
    project_id: int,
    files: list[UploadFile] = File(..., description="Up to 10 gallery images (JPG, JPEG, PNG, WEBP, max 5 MB each)"),
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> ProjectImagesUploadResponse:
    """Upload and attach gallery images to a project."""
    result = await project_image_service.add_gallery_images(
        db=db,
        project_id=project_id,
        files=files,
    )
    public_cache.invalidate_prefixes("projects:")
    records = [ProjectImageOut.model_validate(item) for item in result["records"]]
    failed_items = result["failed"] or None
    message = "Gallery images uploaded successfully"
    if failed_items:
        message = f"Gallery images processed ({len(records)} uploaded, {len(failed_items)} failed)"

    return ProjectImagesUploadResponse(
        success=True,
        message=message,
        data=records,
        failed=failed_items,
    )


@router.get("/{project_id}/images", response_model=list[ProjectImageOut])
def list_project_gallery_images(
    project_id: int,
    db: Session = Depends(get_db),
) -> list[ProjectImageOut]:
    """Get all gallery images for a project ordered by display_order."""
    return project_image_service.get_gallery_images(db=db, project_id=project_id)


@router.delete("/{project_id}/images/{image_id}", response_model=ProjectImageDeleteResponse)
async def delete_project_gallery_image(
    project_id: int,
    image_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> ProjectImageDeleteResponse:
    """Delete a gallery image from a project and clean up Cloudinary."""
    result = await project_image_service.delete_gallery_image(
        db=db,
        project_id=project_id,
        image_id=image_id,
    )
    public_cache.invalidate_prefixes("projects:")
    cleanup = result["cloudinary_cleanup"]
    message = (
        "Gallery image deleted; Cloudinary cleanup failed and requires retry."
        if cleanup.get("status") == "failed"
        else "Gallery image deleted successfully."
    )
    return ProjectImageDeleteResponse(
        success=True,
        message=message,
        deleted_id=result["deleted_id"],
        cloudinary_cleanup=cleanup,
    )


@router.put("/{project_id}/images/{image_id}/order", response_model=ProjectImageOut)
def update_project_image_order(
    project_id: int,
    image_id: int,
    payload: ProjectImageOrderUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> ProjectImageOut:
    """Update the display order of a gallery image."""
    updated = project_image_service.update_image_order(
        db=db,
        project_id=project_id,
        image_id=image_id,
        display_order=payload.display_order,
    )
    public_cache.invalidate_prefixes("projects:")
    return updated


@router.put("/{project_id}/main-image", response_model=ProjectOut)
def set_project_main_image(
    project_id: int,
    payload: ProjectMainImageUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(require_authenticated_user),
) -> ProjectOut:
    """Set the project's main image from an existing gallery image or Cloudinary upload."""
    updated = project_image_service.set_main_image(
        db=db,
        project_id=project_id,
        payload=payload,
    )
    public_cache.invalidate_prefixes("projects:")
    return updated
