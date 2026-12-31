"""Drop customer screenshot path.

Revision ID: 0003_drop_customer_screenshot
Revises: 0002_customer_list_fields
Create Date: 2026-12-31 08:04:00.000000

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003_drop_customer_screenshot"
down_revision: Union[str, None] = "0002_customer_list_fields"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_column("customers", "screenshot_path")


def downgrade() -> None:
    op.add_column("customers", sa.Column("screenshot_path", sa.String(length=255), nullable=True))
