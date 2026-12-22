import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.database import engine
from app.routers.admin_users import router as admin_users_router
from app.routers.auth import router as auth_router
from app.routers.builder import router as builder_router
from app.routers.category import router as category_router
from app.routers.dashboard import router as dashboard_router
from app.routers.enquiry import router as enquiry_router
from app.routers.project import router as project_router
from app.routers.project_image import router as project_image_router
from app.routers.sitemap import router as sitemap_router
from app.routers.testimonial import router as testimonial_router
from app.routers.upload import router as upload_router

load_dotenv()

logger = logging.getLogger(__name__)


DEFAULT_ALLOWED_ORIGINS = (
    "http://localhost:5173,http://localhost:5174,"
    "http://127.0.0.1:5173,http://127.0.0.1:5174,"
    "https://www.propertysapphire.com,https://propertysapphire.com,https://admin.propertysapphire.com,https://www.admin.propertysapphire.com"
)


def _parse_allowed_origins() -> list[str]:
    raw_origins = os.getenv("ALLOWED_ORIGINS", DEFAULT_ALLOWED_ORIGINS)
    origins = [
        origin.strip()
        for origin in raw_origins.split(",")
        if origin.strip() and origin.strip() != "*"
    ]
    return origins or [origin.strip() for origin in DEFAULT_ALLOWED_ORIGINS.split(",")]


app = FastAPI(title="Real Estate API")

allowed_origins = _parse_allowed_origins()
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_cache_control_headers(request: Request, call_next):
    response = await call_next(request)
    if request.method == "GET" and response.status_code == 200:
        path = request.url.path
        if (
            path.startswith("/api/categories")
            or path.startswith("/api/projects")
            or path.startswith("/api/builders")
            or path.startswith("/api/testimonials")
        ):
            response.headers.setdefault(
                "Cache-Control",
                "public, max-age=60, stale-while-revalidate=30",
            )
        elif (
            path.startswith("/api/enquiries")
            or path.startswith("/api/dashboard")
            or path.startswith("/api/auth")
        ):
            response.headers.setdefault("Cache-Control", "no-store")
    return response


app.include_router(auth_router)
app.include_router(admin_users_router)
app.include_router(upload_router)
app.include_router(category_router)
app.include_router(builder_router)
app.include_router(project_router)
app.include_router(project_image_router)
app.include_router(enquiry_router)
app.include_router(testimonial_router)
app.include_router(dashboard_router)
app.include_router(sitemap_router)


@app.get("/")
def home():
    return {"message": "Real Estate API is running"}


@app.get("/health")
def health_check():
    """Lightweight health check for Render without querying the database."""
    return {"status": "ok"}


@app.get("/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"database": "Connected successfully"}

    except Exception:
        logger.exception("Database health check failed")
        return {"database": "Connection failed"}
