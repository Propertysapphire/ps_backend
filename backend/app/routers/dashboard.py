"""FastAPI router for aggregated admin dashboard statistics."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.permissions import require_authenticated_user
from app.models.admin_user import AdminUser
from app.models.builder import Builder
from app.models.category import Category
from app.models.enquiry import Enquiry
from app.models.project import Project
from app.models.testimonial import Testimonial

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


class DashboardStatsResponse(BaseModel):
    total_projects: int
    active_projects: int
    featured_projects: int
    total_categories: int
    active_categories: int
    total_enquiries: int
    new_enquiries: int
    total_builders: int
    total_testimonials: int


@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: AdminUser = Depends(require_authenticated_user),
) -> DashboardStatsResponse:
    """Return real-time counts across all primary entities."""
    is_admin = current_user.role == "admin"
    return DashboardStatsResponse(
        total_projects=db.scalar(select(func.count(Project.id))) or 0,
        active_projects=db.scalar(
            select(func.count(Project.id)).where(func.lower(Project.status) == "available")
        )
        or 0,
        featured_projects=db.scalar(
            select(func.count(Project.id)).where(Project.is_featured.is_(True))
        )
        or 0,
        total_categories=db.scalar(select(func.count(Category.id))) or 0,
        active_categories=db.scalar(
            select(func.count(Category.id)).where(Category.status.is_(True))
        )
        or 0,
        total_enquiries=(db.scalar(select(func.count(Enquiry.id))) or 0) if is_admin else 0,
        new_enquiries=(
            db.scalar(
                select(func.count(Enquiry.id)).where(func.lower(Enquiry.status) == "new")
            )
            or 0
        )
        if is_admin
        else 0,
        total_builders=db.scalar(select(func.count(Builder.id))) or 0,
        total_testimonials=db.scalar(select(func.count(Testimonial.id))) or 0,
    )
