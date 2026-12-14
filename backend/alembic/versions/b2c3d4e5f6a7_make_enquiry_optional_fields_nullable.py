"""make enquiry email and property metadata columns nullable

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-12-14 16:50:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "b2c3d4e5f6a7"
down_revision: Union[str, Sequence[str], None] = "a1b2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column(
        "enquiries",
        "email",
        existing_type=sa.String(length=255),
        nullable=True,
    )
    op.alter_column(
        "enquiries",
        "property_category",
        existing_type=sa.String(length=100),
        nullable=True,
    )
    op.alter_column(
        "enquiries",
        "preferred_location",
        existing_type=sa.String(length=255),
        nullable=True,
    )
    op.alter_column(
        "enquiries",
        "property_name",
        existing_type=sa.String(length=255),
        nullable=True,
    )


def downgrade() -> None:
    op.alter_column(
        "enquiries",
        "property_name",
        existing_type=sa.String(length=255),
        nullable=False,
    )
    op.alter_column(
        "enquiries",
        "preferred_location",
        existing_type=sa.String(length=255),
        nullable=False,
    )
    op.alter_column(
        "enquiries",
        "property_category",
        existing_type=sa.String(length=100),
        nullable=False,
    )
    op.alter_column(
        "enquiries",
        "email",
        existing_type=sa.String(length=255),
        nullable=False,
    )
