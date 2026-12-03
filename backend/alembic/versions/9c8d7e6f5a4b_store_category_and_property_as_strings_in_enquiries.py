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
    """Replace project_id and category_id FKs with plain-text property_category and property_name."""
    op.add_column('enquiries', sa.Column('property_category', sa.String(length=100), nullable=True))
    op.add_column('enquiries', sa.Column('property_name', sa.String(length=255), nullable=True))

    # Preserve existing enquiry records by populating plain-text fields from linked rows
    op.execute(
        """
        UPDATE enquiries e
        SET
            property_name = COALESCE(
                (SELECT p.name FROM projects p WHERE p.id = e.project_id),
                'General Enquiry'
            ),
            property_category = COALESCE(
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

    op.alter_column('enquiries', 'property_category', existing_type=sa.String(length=100), nullable=False)
    op.alter_column('enquiries', 'property_name', existing_type=sa.String(length=255), nullable=False)
    op.alter_column('enquiries', 'preferred_location', existing_type=sa.String(length=255), nullable=False)

    op.create_index(op.f('ix_enquiries_property_category'), 'enquiries', ['property_category'], unique=False)
    op.create_index(op.f('ix_enquiries_property_name'), 'enquiries', ['property_name'], unique=False)

    _drop_fk_for_column('enquiries', 'category_id')
    _drop_index_for_column('enquiries', 'category_id')
    op.drop_column('enquiries', 'category_id')

    _drop_fk_for_column('enquiries', 'project_id')
    _drop_index_for_column('enquiries', 'project_id')
    op.drop_column('enquiries', 'project_id')


def downgrade() -> None:
    """Restore nullable project_id and category_id columns and drop plain-text columns."""
    op.add_column('enquiries', sa.Column('project_id', sa.Integer(), nullable=True))
    op.add_column('enquiries', sa.Column('category_id', sa.Integer(), nullable=True))
    op.create_index(op.f('ix_enquiries_project_id'), 'enquiries', ['project_id'], unique=False)
    op.create_index(op.f('ix_enquiries_category_id'), 'enquiries', ['category_id'], unique=False)
    op.create_foreign_key(
        'fk_enquiries_project_id_projects',
        'enquiries',
        'projects',
        ['project_id'],
        ['id'],
        ondelete='SET NULL',
    )
    op.create_foreign_key(
        'fk_enquiries_category_id_categories',
        'enquiries',
        'categories',
        ['category_id'],
        ['id'],
        ondelete='SET NULL',
    )

    op.alter_column('enquiries', 'preferred_location', existing_type=sa.String(length=255), nullable=True)
    op.drop_index(op.f('ix_enquiries_property_name'), table_name='enquiries')
    op.drop_index(op.f('ix_enquiries_property_category'), table_name='enquiries')
    op.drop_column('enquiries', 'property_name')
    op.drop_column('enquiries', 'property_category')
