"""FastAPI router for Cloudinary image upload and deletion endpoints."""

from typing import Any

from fastapi import APIRouter, Depends, File, Query, UploadFile
from pydantic import BaseModel

from app.dependencies.permissions import require_authenticated_user
from app.models.admin_user import AdminUser
from app.services.cloudinary_service import (
    delete_image,
    upload_image,
    upload_multiple_images,
)

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])


class ImageUploadData(BaseModel):
    secure_url: str
    public_id: str


class SingleImageUploadResponse(BaseModel):
    success: bool = True
    message: str
    data: ImageUploadData


class MultipleImageUploadResponse(BaseModel):
    success: bool = True
    message: str
    data: list[ImageUploadData]
    failed: list[dict[str, Any]] | None = None


class DeleteImageResponse(BaseModel):
    success: bool = True
    message: str
    data: dict[str, Any]


@router.post("/image", response_model=SingleImageUploadResponse)
async def upload_single_image(
    file: UploadFile = File(..., description="Image file (JPG, JPEG, PNG, WEBP, max 5 MB)"),
    _: AdminUser = Depends(require_authenticated_user),
) -> SingleImageUploadResponse:
    """Upload a single project image to Cloudinary."""
    result = await upload_image(
        file=file,
        folder="real-estate/projects",
        preset="main",
    )
    return SingleImageUploadResponse(
        success=True,
        message="Image uploaded successfully",
        data=ImageUploadData(**result),
    )


@router.post("/images", response_model=MultipleImageUploadResponse)
async def upload_gallery_images(
    files: list[UploadFile] = File(..., description="Up to 10 image files (JPG, JPEG, PNG, WEBP, max 5 MB each)"),
    _: AdminUser = Depends(require_authenticated_user),
) -> MultipleImageUploadResponse:
    """Upload up to 10 project gallery images to Cloudinary."""
    result = await upload_multiple_images(
        files=files,
        folder="real-estate/projects/gallery",
        preset="gallery",
    )
    uploaded_items = [ImageUploadData(**item) for item in result["uploaded"]]
    failed_items = result["failed"] or None

    message = "Images processed"
    if failed_items:
        message = f"Images processed ({len(uploaded_items)} uploaded, {len(failed_items)} failed)"

    return MultipleImageUploadResponse(
        success=True,
        message=message,
        data=uploaded_items,
        failed=failed_items,
    )


@router.delete("/image", response_model=DeleteImageResponse)
async def delete_uploaded_image(
    public_id: str = Query(..., min_length=1, description="Cloudinary public_id of the image to delete"),
    _: AdminUser = Depends(require_authenticated_user),
) -> DeleteImageResponse:
    """Delete an image from Cloudinary using its public_id."""
    result = await delete_image(public_id=public_id)
    return DeleteImageResponse(
        success=True,
        message="Image deleted successfully",
        data=result,
    )
