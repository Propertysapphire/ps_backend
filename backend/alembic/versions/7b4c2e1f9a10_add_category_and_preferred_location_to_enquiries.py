"""add category_id and preferred_location to enquiries

Revision ID: 7b4c2e1f9a10
Revises: 33e5913772bd
Create Date: 2026-12-03 12:41:40.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7b4c2e1f9a10'
down_revision: Union[str, Sequence[str], None] = '33e5913772bd'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add nullable category_id and preferred_location columns preserving existing enquiries."""
    op.add_column('enquiries', sa.Column('category_id', sa.Integer(), nullable=True))
    op.add_column('enquiries', sa.Column('preferred_location', sa.String(length=255), nullable=True))
    op.create_index(op.f('ix_enquiries_category_id'), 'enquiries', ['category_id'], unique=False)
    op.create_foreign_key(
        'fk_enquiries_category_id_categories',
        'enquiries',
        'categories',
        ['category_id'],
        ['id'],
        ondelete='SET NULL',
    )


def downgrade() -> None:
    """Remove category_id and preferred_location columns from enquiries."""
    op.drop_constraint('fk_enquiries_category_id_categories', 'enquiries', type_='foreignkey')
    op.drop_index(op.f('ix_enquiries_category_id'), table_name='enquiries')
    op.drop_column('enquiries', 'preferred_location')
    op.drop_column('enquiries', 'category_id')
