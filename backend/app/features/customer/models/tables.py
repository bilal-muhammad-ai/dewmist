from sqlalchemy import text
from sqlalchemy.engine import Connection

from app.features.customer.config.wards import WARD_NAMES


def create_customer_tables(connection: Connection) -> None:
    ward_values = ", ".join(f"'{ward}'" for ward in WARD_NAMES)
    connection.execute(
        text(
            f"""
            CREATE TABLE IF NOT EXISTS customers (
                id SERIAL PRIMARY KEY,
                name VARCHAR(160) NOT NULL,
                phone_number VARCHAR(40) NOT NULL,
                street_address VARCHAR(255) NOT NULL,
                ward_name VARCHAR(40) NOT NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                CONSTRAINT customers_ward_name_allowed CHECK (ward_name IN ({ward_values}))
            )
            """
        )
    )
