"""Replace Clerk columns with local SQLite user authentication fields.

Revision ID: a1b2c3d4e5f6
Revises: 533c9049d096
Create Date: 2026-12-18 23:45:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'a1b2c3d4e5f6'
down_revision = '533c9049d096'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_users_clerk_id'))
        batch_op.drop_column('clerk_id')
        batch_op.drop_column('full_name')
        batch_op.drop_column('account_type')
        batch_op.add_column(sa.Column('user_id', sa.String(length=128), nullable=False))
        batch_op.add_column(sa.Column('password_hash', sa.String(length=255), nullable=False))
        batch_op.add_column(sa.Column('role', sa.String(length=32), nullable=False))
        batch_op.add_column(sa.Column('name', sa.String(length=120), nullable=False))
        batch_op.alter_column(
            'email',
            existing_type=sa.String(length=255),
            nullable=True,
        )
        batch_op.create_index(batch_op.f('ix_users_user_id'), ['user_id'], unique=True)


def downgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_users_user_id'))
        batch_op.alter_column(
            'email',
            existing_type=sa.String(length=255),
            nullable=False,
        )
        batch_op.drop_column('name')
        batch_op.drop_column('role')
        batch_op.drop_column('password_hash')
        batch_op.drop_column('user_id')
        batch_op.add_column(sa.Column('account_type', sa.String(length=32), nullable=False))
        batch_op.add_column(sa.Column('full_name', sa.String(length=120), nullable=False))
        batch_op.add_column(sa.Column('clerk_id', sa.String(length=128), nullable=False))
        batch_op.create_index(batch_op.f('ix_users_clerk_id'), ['clerk_id'], unique=True)
