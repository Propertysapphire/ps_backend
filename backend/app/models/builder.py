"""SQLAlchemy model for real estate developers / builders."""

from sqlalchemy import Boolean, DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Builder(Base):
    __tablename__ = "builders"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(150), unique=True, nullable=False, index=True)
    short_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    established: Mapped[str | None] = mapped_column(String(20), nullable=True)
    headquarters: Mapped[str | None] = mapped_column(String(120), nullable=True)
    badge: Mapped[str | None] = mapped_column(String(150), nullable=True)
    tagline: Mapped[str | None] = mapped_column(String(255), nullable=True)
    color: Mapped[str | None] = mapped_column(String(30), nullable=True)
    accent: Mapped[str | None] = mapped_column(String(30), nullable=True)
    notable_projects: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    projects = relationship("Project", back_populates="builder")
