from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class ProjectDetail(Base):
    __tablename__ = "project_details"

    id: Mapped[int] = mapped_column(primary_key=True)

    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False
    )

    detail_name: Mapped[str] = mapped_column(String(150), nullable=False)
    detail_value: Mapped[str] = mapped_column(Text, nullable=False)

    project = relationship("Project", back_populates="details")