"""add builders, testimonials, and extended project fields

Revision ID: a1b2c3d4e5f6
Revises: 9c8d7e6f5a4b
Create Date: 2026-12-04 12:36:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, Sequence[str], None] = '9c8d7e6f5a4b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create builders and testimonials tables and add nullable metadata columns to projects."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_tables = set(inspector.get_table_names())

    if 'builders' not in existing_tables:
        op.create_table(
            'builders',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('name', sa.String(length=150), nullable=False),
            sa.Column('short_name', sa.String(length=100), nullable=True),
            sa.Column('established', sa.String(length=20), nullable=True),
            sa.Column('headquarters', sa.String(length=120), nullable=True),
            sa.Column('badge', sa.String(length=150), nullable=True),
            sa.Column('tagline', sa.String(length=255), nullable=True),
            sa.Column('color', sa.String(length=30), nullable=True),
            sa.Column('accent', sa.String(length=30), nullable=True),
            sa.Column('notable_projects', sa.Text(), nullable=True),
            sa.Column('status', sa.Boolean(), server_default=sa.text('true'), nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
            sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
            sa.PrimaryKeyConstraint('id'),
            sa.UniqueConstraint('name'),
        )
        op.create_index(op.f('ix_builders_name'), 'builders', ['name'], unique=True)
        op.create_index(op.f('ix_builders_status'), 'builders', ['status'], unique=False)

    if 'testimonials' not in existing_tables:
        op.create_table(
            'testimonials',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('name', sa.String(length=150), nullable=False),
            sa.Column('role', sa.String(length=200), nullable=True),
            sa.Column('location', sa.String(length=120), nullable=True),
            sa.Column('property_category', sa.String(length=100), nullable=True),
            sa.Column('project_name', sa.String(length=200), nullable=True),
            sa.Column('rating', sa.Integer(), server_default='5', nullable=False),
            sa.Column('avatar', sa.String(length=10), nullable=True),
            sa.Column('image', sa.String(length=500), nullable=True),
            sa.Column('quote', sa.Text(), nullable=False),
            sa.Column('verified', sa.Boolean(), server_default=sa.text('true'), nullable=False),
            sa.Column('display_date', sa.String(length=60), nullable=True),
            sa.Column('status', sa.Boolean(), server_default=sa.text('true'), nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
            sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
            sa.PrimaryKeyConstraint('id'),
        )
        op.create_index(op.f('ix_testimonials_status'), 'testimonials', ['status'], unique=False)

    project_cols = {col['name'] for col in inspector.get_columns('projects')}
    project_indexes = {idx['name'] for idx in inspector.get_indexes('projects')}
    project_fk_cols = {
        col
        for fk in inspector.get_foreign_keys('projects')
        for col in (fk.get('constrained_columns') or [])
    }

    if 'builder_id' not in project_cols:
        op.add_column('projects', sa.Column('builder_id', sa.Integer(), nullable=True))
    if 'city' not in project_cols:
        op.add_column('projects', sa.Column('city', sa.String(length=100), nullable=True))
    if 'price_label' not in project_cols:
        op.add_column('projects', sa.Column('price_label', sa.String(length=100), nullable=True))
    if 'rera_id' not in project_cols:
        op.add_column('projects', sa.Column('rera_id', sa.String(length=100), nullable=True))
    if 'possession' not in project_cols:
        op.add_column('projects', sa.Column('possession', sa.String(length=100), nullable=True))

    ix_builder = op.f('ix_projects_builder_id')
    ix_city = op.f('ix_projects_city')
    if ix_builder not in project_indexes:
        op.create_index(ix_builder, 'projects', ['builder_id'], unique=False)
    if ix_city not in project_indexes:
        op.create_index(ix_city, 'projects', ['city'], unique=False)

    if 'builder_id' not in project_fk_cols:
        op.create_foreign_key(
            'fk_projects_builder_id_builders',
            'projects',
            'builders',
            ['builder_id'],
            ['id'],
            ondelete='SET NULL',
        )


def downgrade() -> None:
    """Drop added project columns and builders/testimonials tables idempotently."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_tables = set(inspector.get_table_names())

    if 'projects' in existing_tables:
        project_cols = {col['name'] for col in inspector.get_columns('projects')}
        project_indexes = {idx['name'] for idx in inspector.get_indexes('projects')}

        for fk in inspector.get_foreign_keys('projects'):
            if 'builder_id' in (fk.get('constrained_columns') or []) and fk.get('name'):
                op.drop_constraint(fk['name'], 'projects', type_='foreignkey')

        for ix_name in (op.f('ix_projects_city'), op.f('ix_projects_builder_id')):
            if ix_name in project_indexes:
                op.drop_index(ix_name, table_name='projects')

        for col_name in ('possession', 'rera_id', 'price_label', 'city', 'builder_id'):
            if col_name in project_cols:
                op.drop_column('projects', col_name)

    if 'testimonials' in existing_tables:
        op.drop_index(op.f('ix_testimonials_status'), table_name='testimonials')
        op.drop_table('testimonials')

    if 'builders' in existing_tables:
        op.drop_index(op.f('ix_builders_status'), table_name='builders')
        op.drop_index(op.f('ix_builders_name'), table_name='builders')
        op.drop_table('builders')
