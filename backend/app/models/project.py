from sqlalchemy import (
    String, Text, ForeignKey, Numeric,
    Boolean, DateTime, func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)

    category_id: Mapped[int] = mapped_column(
        ForeignKey("categories.id"),
        nullable=False
    )

    builder_id: Mapped[int | None] = mapped_column(
        ForeignKey("builders.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)

    main_image: Mapped[str | None] = mapped_column(String(500))
    main_image_public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    short_description: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str | None] = mapped_column(Text)
    location: Mapped[str | None] = mapped_column(String(255))
    city: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    price: Mapped[float | None] = mapped_column(Numeric(15, 2))
    price_label: Mapped[str | None] = mapped_column(String(100), nullable=True)
    rera_id: Mapped[str | None] = mapped_column(String(100), nullable=True)
    possession: Mapped[str | None] = mapped_column(String(100), nullable=True)

    status: Mapped[str] = mapped_column(
        String(30), default="Available"
    )

    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    category = relationship("Category", back_populates="projects")
    builder = relationship("Builder", back_populates="projects")

    images = relationship(
        "ProjectImage",
        back_populates="project",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    details = relationship(
        "ProjectDetail",
        back_populates="project",
        cascade="all, delete-orphan",
        passive_deletes=True
    )