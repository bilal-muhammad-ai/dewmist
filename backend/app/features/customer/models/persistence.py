from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, String, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from app.features.customer.config.categories import CATEGORY_NAMES, PREFERRED_DELIVERY_TIMES


class Base(DeclarativeBase):
    pass


_CATEGORY_VALUES = ", ".join(f"'{category}'" for category in CATEGORY_NAMES)
_PREFERRED_DELIVERY_TIME_VALUES = ", ".join(f"'{preferred_time}'" for preferred_time in PREFERRED_DELIVERY_TIMES)


class Customer(Base):
    __tablename__ = "customers"
    __table_args__ = (
        CheckConstraint("status IN ('active', 'inactive')", name="customers_status_allowed"),
        CheckConstraint(f"category IN ({_CATEGORY_VALUES})", name="customers_category_allowed"),
        CheckConstraint(
            f"preferred_delivery_time IS NULL OR preferred_delivery_time IN ({_PREFERRED_DELIVERY_TIME_VALUES})",
            name="customers_preferred_delivery_time_allowed",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160))
    phone_number: Mapped[str] = mapped_column(String(40))
    alternative_phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    category: Mapped[str] = mapped_column(String(20), default="residential", server_default="residential")
    street_address: Mapped[str] = mapped_column(String(255))
    ward_name: Mapped[str] = mapped_column(String(40))
    house_number: Mapped[str | None] = mapped_column(String(40), nullable=True)
    notes: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    delivery_instructions: Mapped[str | None] = mapped_column(String(500), nullable=True)
    preferred_delivery_time: Mapped[str | None] = mapped_column(String(20), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="active", server_default="active")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )
