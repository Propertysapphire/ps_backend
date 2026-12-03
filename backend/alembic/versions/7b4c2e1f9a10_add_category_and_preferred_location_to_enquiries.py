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
    """Add nullable category_id and preferred_location columns idempotently."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_cols = {col['name'] for col in inspector.get_columns('enquiries')}
    existing_indexes = {idx['name'] for idx in inspector.get_indexes('enquiries')}
    existing_fk_cols = {
        col
        for fk in inspector.get_foreign_keys('enquiries')
        for col in (fk.get('constrained_columns') or [])
    }

    if 'category_id' not in existing_cols:
        op.add_column('enquiries', sa.Column('category_id', sa.Integer(), nullable=True))

    if 'preferred_location' not in existing_cols:
        op.add_column('enquiries', sa.Column('preferred_location', sa.String(length=255), nullable=True))

    ix_name = op.f('ix_enquiries_category_id')
    if ix_name not in existing_indexes:
        op.create_index(ix_name, 'enquiries', ['category_id'], unique=False)

    if 'category_id' not in existing_fk_cols:
        op.create_foreign_key(
            'fk_enquiries_category_id_categories',
            'enquiries',
            'categories',
            ['category_id'],
            ['id'],
            ondelete='SET NULL',
        )


def downgrade() -> None:
    """Remove category_id and preferred_location columns idempotently."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_cols = {col['name'] for col in inspector.get_columns('enquiries')}
    existing_indexes = {idx['name'] for idx in inspector.get_indexes('enquiries')}

    for fk in inspector.get_foreign_keys('enquiries'):
        if 'category_id' in (fk.get('constrained_columns') or []) and fk.get('name'):
            op.drop_constraint(fk['name'], 'enquiries', type_='foreignkey')

    ix_name = op.f('ix_enquiries_category_id')
    if ix_name in existing_indexes:
        op.drop_index(ix_name, table_name='enquiries')

    if 'preferred_location' in existing_cols:
        op.drop_column('enquiries', 'preferred_location')

    if 'category_id' in existing_cols:
        op.drop_column('enquiries', 'category_id')
