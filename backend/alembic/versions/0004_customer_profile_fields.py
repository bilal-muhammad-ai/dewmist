"""Add customer category, contact, notes, and delivery preference fields.

Revision ID: 0004_customer_profile_fields
Revises: 0003_drop_customer_screenshot
Create Date: 2027-01-02 14:29:00.000000

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

from app.features.customer.config.categories import CATEGORY_NAMES, PREFERRED_DELIVERY_TIMES

revision: str = "0004_customer_profile_fields"
down_revision: Union[str, None] = "0003_drop_customer_screenshot"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("customers", sa.Column("alternative_phone", sa.String(length=40), nullable=True))
    op.add_column(
        "customers",
        sa.Column("category", sa.String(length=20), server_default="residential", nullable=False),
    )
    op.add_column("customers", sa.Column("notes", sa.String(length=2000), nullable=True))
    op.add_column("customers", sa.Column("delivery_instructions", sa.String(length=500), nullable=True))
    op.add_column("customers", sa.Column("preferred_delivery_time", sa.String(length=20), nullable=True))

    category_values = ", ".join(f"'{category}'" for category in CATEGORY_NAMES)
    preferred_time_values = ", ".join(f"'{preferred_time}'" for preferred_time in PREFERRED_DELIVERY_TIMES)
    op.create_check_constraint(
        "customers_category_allowed",
        "customers",
        f"category IN ({category_values})",
    )
    op.create_check_constraint(
        "customers_preferred_delivery_time_allowed",
        "customers",
        f"preferred_delivery_time IS NULL OR preferred_delivery_time IN ({preferred_time_values})",
    )


def downgrade() -> None:
    op.drop_constraint("customers_preferred_delivery_time_allowed", "customers", type_="check")
    op.drop_constraint("customers_category_allowed", "customers", type_="check")
    op.drop_column("customers", "preferred_delivery_time")
    op.drop_column("customers", "delivery_instructions")
    op.drop_column("customers", "notes")
    op.drop_column("customers", "category")
    op.drop_column("customers", "alternative_phone")
