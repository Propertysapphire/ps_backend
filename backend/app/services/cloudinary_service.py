"""Reusable Cloudinary image upload, optimization, and deletion service."""

from __future__ import annotations

import asyncio
import logging
import os
import uuid
from typing import Any

import cloudinary.uploader
from cloudinary.utils import cloudinary_url
from fastapi import HTTPException, UploadFile, status

import app.core.cloudinary  # noqa: F401 - ensures Cloudinary SDK is configured

logger = logging.getLogger(__name__)

MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_BATCH_IMAGES = 10

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}

# Consistent, reusable dimension presets to avoid arbitrary transformation proliferation.
IMAGE_PRESETS: dict[str, dict[str, int]] = {
    "main": {"width": 1600, "height": 1200},
    "gallery": {"width": 1200, "height": 900},
    "thumbnail": {"width": 400, "height": 300},
}


def _has_valid_image_signature(data: bytes) -> bool:
    """Verify magic bytes for JPEG, PNG, or WEBP."""
    if data.startswith(b"\xff\xd8\xff"):
        return True
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return True
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return True
    return False


async def _read_and_validate_image(file: UploadFile) -> bytes:
    """Validate file type, signature, and size, then return raw bytes and close file."""
    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No image file provided.",
        )

    ext = os.path.splitext(file.filename)[1].lower()
    content_type = (file.content_type or "").lower()

    if ext not in ALLOWED_EXTENSIONS or (
        content_type and content_type not in ALLOWED_CONTENT_TYPES
    ):
        await file.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Allowed types: JPG, JPEG, PNG, WEBP.",
        )

    try:
        # Read up to MAX_IMAGE_SIZE_BYTES + 1 to detect oversized files without buffering unbounded data.
        data = await file.read(MAX_IMAGE_SIZE_BYTES + 1)
    finally:
        await file.close()

    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )

    if len(data) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail="Image size exceeds the maximum allowed limit of 5 MB.",
        )

    if not _has_valid_image_signature(data):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image content. Only valid JPG, JPEG, PNG, and WEBP images are supported.",
        )

    return data


def build_optimized_image_url(
    public_id: str,
    preset: str = "main",
    version: int | str | None = None,
) -> str:
    """Build a reusable Cloudinary delivery URL with f_auto, q_auto:good, and c_limit."""
    dims = IMAGE_PRESETS.get(preset, IMAGE_PRESETS["main"])
    url, _ = cloudinary_url(
        public_id,
        secure=True,
        resource_type="image",
        fetch_format="auto",
        quality="auto:good",
        crop="limit",
        width=dims["width"],
        height=dims["height"],
        version=version,
    )
    return url


def _upload_bytes_sync(
    data: bytes,
    folder: str,
    preset: str,
) -> dict[str, Any]:
    """Synchronous Cloudinary upload helper (run inside a worker thread)."""
    dims = IMAGE_PRESETS.get(preset, IMAGE_PRESETS["main"])
    unique_id = uuid.uuid4().hex
    return cloudinary.uploader.upload(
        data,
        resource_type="image",
        folder=folder,
        public_id=unique_id,
        unique_filename=False,
        overwrite=False,
        # Cap stored dimensions on upload to reduce Cloudinary storage consumption.
        transformation={
            "width": dims["width"],
            "height": dims["height"],
            "crop": "limit",
            "quality": "auto:good",
        },
    )


async def upload_image(
    file: UploadFile,
    folder: str = "real-estate/projects",
    preset: str = "main",
) -> dict[str, str]:
    """Validate and upload a single image to Cloudinary without blocking the event loop."""
    data = await _read_and_validate_image(file)

    try:
        result = await asyncio.to_thread(_upload_bytes_sync, data, folder, preset)
    except HTTPException:
        raise
    except Exception:
        logger.exception("Cloudinary upload failed for folder=%s", folder)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to upload image to Cloudinary.",
        )

    public_id = result.get("public_id")
    if not public_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Cloudinary did not return a valid public_id.",
        )

    optimized_url = build_optimized_image_url(
        public_id=public_id,
        preset=preset,
        version=result.get("version"),
    )

    return {
        "secure_url": optimized_url,
        "public_id": public_id,
    }


async def upload_multiple_images(
    files: list[UploadFile],
    folder: str = "real-estate/projects/gallery",
    preset: str = "gallery",
) -> dict[str, Any]:
    """Upload multiple images to Cloudinary and report both successes and individual failures."""
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one image file is required.",
        )

    if len(files) > MAX_BATCH_IMAGES:
        for file in files:
            await file.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Maximum {MAX_BATCH_IMAGES} images are allowed per request.",
        )

    uploaded: list[dict[str, str]] = []
    failed: list[dict[str, Any]] = []

    for file in files:
        filename = file.filename or "unknown"
        try:
            result = await upload_image(file=file, folder=folder, preset=preset)
            uploaded.append(result)
        except HTTPException as exc:
            failed.append(
                {
                    "filename": filename,
                    "status_code": exc.status_code,
                    "error": exc.detail,
                }
            )
        except Exception:
            logger.exception("Unexpected error uploading file=%s", filename)
            failed.append(
                {
                    "filename": filename,
                    "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
                    "error": "Unexpected error while uploading image.",
                }
            )

    if not uploaded and failed:
        # If every file failed, surface the first failure's status code directly.
        first_error = failed[0]
        raise HTTPException(
            status_code=first_error["status_code"],
            detail=first_error["error"] if len(failed) == 1 else failed,
        )

    return {
        "uploaded": uploaded,
        "failed": failed,
    }


async def delete_image(public_id: str) -> dict[str, Any]:
    """Delete an image from Cloudinary by its public_id."""
    cleaned_id = (public_id or "").strip()
    if not cleaned_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="public_id is required.",
        )

    try:
        result = await asyncio.to_thread(
            cloudinary.uploader.destroy,
            cleaned_id,
            resource_type="image",
            invalidate=True,
        )
    except Exception:
        logger.exception("Cloudinary delete failed for public_id=%s", cleaned_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete image from Cloudinary.",
        )

    deletion_status = result.get("result")
    if deletion_status == "ok":
        return {
            "public_id": cleaned_id,
            "result": "ok",
        }
    if deletion_status == "not found":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Image not found for public_id '{cleaned_id}'.",
        )

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Unexpected response from Cloudinary while deleting image.",
    )
