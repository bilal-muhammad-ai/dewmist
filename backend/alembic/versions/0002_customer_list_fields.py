"""Add customer house number, status, and screenshot path.

Revision ID: 0002_customer_list_fields
Revises: 0001_baseline
Create Date: 2026-12-29 16:53:00.000000

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_customer_list_fields"
down_revision: Union[str, None] = "0001_baseline"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("customers", sa.Column("house_number", sa.String(length=40), nullable=True))
    op.add_column(
        "customers",
        sa.Column("status", sa.String(length=20), server_default="active", nullable=False),
    )
    op.add_column("customers", sa.Column("screenshot_path", sa.String(length=255), nullable=True))
    op.create_check_constraint(
        "customers_status_allowed",
        "customers",
        "status IN ('active', 'inactive')",
    )


def downgrade() -> None:
    op.drop_constraint("customers_status_allowed", "customers", type_="check")
    op.drop_column("customers", "screenshot_path")
    op.drop_column("customers", "status")
    op.drop_column("customers", "house_number")
