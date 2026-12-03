"""store category and property as plain strings in enquiries

Revision ID: 9c8d7e6f5a4b
Revises: 7b4c2e1f9a10
Create Date: 2026-12-03 12:47:15.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '9c8d7e6f5a4b'
down_revision: Union[str, Sequence[str], None] = '7b4c2e1f9a10'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _drop_fk_for_column(table_name: str, column_name: str) -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    for fk in inspector.get_foreign_keys(table_name):
        if column_name in (fk.get('constrained_columns') or []) and fk.get('name'):
            op.drop_constraint(fk['name'], table_name, type_='foreignkey')


def _drop_index_for_column(table_name: str, column_name: str) -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    for idx in inspector.get_indexes(table_name):
        if column_name in (idx.get('column_names') or []) and idx.get('name'):
            op.drop_index(idx['name'], table_name=table_name)


def upgrade() -> None:
    """Safely add plain-text enquiry columns, backfill existing records, and drop FKs."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_cols = {col['name'] for col in inspector.get_columns('enquiries')}

    if 'property_category' not in existing_cols:
        op.add_column('enquiries', sa.Column('property_category', sa.String(length=100), nullable=True))
    if 'property_name' not in existing_cols:
        op.add_column('enquiries', sa.Column('property_name', sa.String(length=255), nullable=True))
    if 'preferred_location' not in existing_cols:
        op.add_column('enquiries', sa.Column('preferred_location', sa.String(length=255), nullable=True))

    has_project_id = 'project_id' in existing_cols
    has_category_id = 'category_id' in existing_cols

    if has_project_id and has_category_id:
        op.execute(
            """
            UPDATE enquiries e
            SET
                property_name = COALESCE(
                    NULLIF(e.property_name, ''),
                    (SELECT p.name FROM projects p WHERE p.id = e.project_id),
                    'General Enquiry'
                ),
                property_category = COALESCE(
                    NULLIF(e.property_category, ''),
                    (SELECT c.name FROM categories c WHERE c.id = e.category_id),
                    (SELECT c2.name FROM projects p2 JOIN categories c2 ON c2.id = p2.category_id WHERE p2.id = e.project_id),
                    'General'
                ),
                preferred_location = COALESCE(
                    NULLIF(e.preferred_location, ''),
                    (SELECT p3.location FROM projects p3 WHERE p3.id = e.project_id),
                    'Not Specified'
                )
            """
        )
    elif has_project_id:
        op.execute(
            """
            UPDATE enquiries e
            SET
                property_name = COALESCE(
                    NULLIF(e.property_name, ''),
                    (SELECT p.name FROM projects p WHERE p.id = e.project_id),
                    'General Enquiry'
                ),
                property_category = COALESCE(
                    NULLIF(e.property_category, ''),
                    (SELECT c2.name FROM projects p2 JOIN categories c2 ON c2.id = p2.category_id WHERE p2.id = e.project_id),
                    'General'
                ),
                preferred_location = COALESCE(
                    NULLIF(e.preferred_location, ''),
                    (SELECT p3.location FROM projects p3 WHERE p3.id = e.project_id),
                    'Not Specified'
                )
            """
        )
    else:
        op.execute(
            """
            UPDATE enquiries
            SET
                property_name = COALESCE(NULLIF(property_name, ''), 'General Enquiry'),
                property_category = COALESCE(NULLIF(property_category, ''), 'General'),
                preferred_location = COALESCE(NULLIF(preferred_location, ''), 'Not Specified')
            """
        )

    op.alter_column('enquiries', 'property_category', existing_type=sa.String(length=100), nullable=False)
    op.alter_column('enquiries', 'property_name', existing_type=sa.String(length=255), nullable=False)
    op.alter_column('enquiries', 'preferred_location', existing_type=sa.String(length=255), nullable=False)

    existing_indexes = {idx['name'] for idx in sa.inspect(bind).get_indexes('enquiries')}
    ix_category = op.f('ix_enquiries_property_category')
    ix_property = op.f('ix_enquiries_property_name')
    if ix_category not in existing_indexes:
        op.create_index(ix_category, 'enquiries', ['property_category'], unique=False)
    if ix_property not in existing_indexes:
        op.create_index(ix_property, 'enquiries', ['property_name'], unique=False)

    if has_category_id:
        _drop_fk_for_column('enquiries', 'category_id')
        _drop_index_for_column('enquiries', 'category_id')
        op.drop_column('enquiries', 'category_id')

    if has_project_id:
        _drop_fk_for_column('enquiries', 'project_id')
        _drop_index_for_column('enquiries', 'project_id')
        op.drop_column('enquiries', 'project_id')


def downgrade() -> None:
    """Restore nullable project_id and category_id columns idempotently."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_cols = {col['name'] for col in inspector.get_columns('enquiries')}
    existing_indexes = {idx['name'] for idx in inspector.get_indexes('enquiries')}

    if 'project_id' not in existing_cols:
        op.add_column('enquiries', sa.Column('project_id', sa.Integer(), nullable=True))
    if 'category_id' not in existing_cols:
        op.add_column('enquiries', sa.Column('category_id', sa.Integer(), nullable=True))

    ix_proj = op.f('ix_enquiries_project_id')
    ix_cat = op.f('ix_enquiries_category_id')
    if ix_proj not in existing_indexes:
        op.create_index(ix_proj, 'enquiries', ['project_id'], unique=False)
    if ix_cat not in existing_indexes:
        op.create_index(ix_cat, 'enquiries', ['category_id'], unique=False)

    existing_fk_cols = {
        col
        for fk in inspector.get_foreign_keys('enquiries')
        for col in (fk.get('constrained_columns') or [])
    }
    if 'project_id' not in existing_fk_cols:
        op.create_foreign_key(
            'fk_enquiries_project_id_projects',
            'enquiries',
            'projects',
            ['project_id'],
            ['id'],
            ondelete='SET NULL',
        )
    if 'category_id' not in existing_fk_cols:
        op.create_foreign_key(
            'fk_enquiries_category_id_categories',
            'enquiries',
            'categories',
            ['category_id'],
            ['id'],
            ondelete='SET NULL',
        )

    if 'preferred_location' in existing_cols:
        op.alter_column('enquiries', 'preferred_location', existing_type=sa.String(length=255), nullable=True)

    ix_prop_name = op.f('ix_enquiries_property_name')
    ix_prop_cat = op.f('ix_enquiries_property_category')
    if ix_prop_name in existing_indexes:
        op.drop_index(ix_prop_name, table_name='enquiries')
    if ix_prop_cat in existing_indexes:
        op.drop_index(ix_prop_cat, table_name='enquiries')
    if 'property_name' in existing_cols:
        op.drop_column('enquiries', 'property_name')
    if 'property_category' in existing_cols:
        op.drop_column('enquiries', 'property_category')
