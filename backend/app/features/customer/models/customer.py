from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.features.customer.config.wards import ALLOWED_WARD_NAMES

CustomerStatus = Literal["active", "inactive"]
ALLOWED_PAGE_SIZES = frozenset({10, 25, 50, 100})


def _require_text(value: str) -> str:
    stripped = value.strip()
    if not stripped:
        raise ValueError("must not be empty")
    return stripped


def _optional_text(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    return stripped or None


class CustomerWrite(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    phone_number: str = Field(min_length=1, max_length=40)
    street_address: str = Field(min_length=1, max_length=255)
    ward_name: str = Field(min_length=1, max_length=40)
    house_number: str | None = Field(default=None, max_length=40)
    status: CustomerStatus = "active"

    @field_validator("name", "phone_number", "street_address", "ward_name")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        return _require_text(value)

    @field_validator("house_number")
    @classmethod
    def strip_optional_text(cls, value: str | None) -> str | None:
        return _optional_text(value)

    @field_validator("ward_name")
    @classmethod
    def validate_ward_name(cls, value: str) -> str:
        if value not in ALLOWED_WARD_NAMES:
            raise ValueError("ward_name must be one of the allowed wards")
        return value


class CustomerCreate(CustomerWrite):
    pass


class CustomerUpdate(CustomerWrite):
    pass


class CustomerOut(BaseModel):
    id: int
    name: str
    phone_number: str
    street_address: str
    ward_name: str
    house_number: str | None
    status: CustomerStatus
    created_at: datetime
    updated_at: datetime


class CustomerSummary(BaseModel):
    total: int
    active: int
    inactive: int


class CustomerListResponse(BaseModel):
    items: list[CustomerOut]
    total: int
    page: int
    page_size: int
    summary: CustomerSummary


class CustomerListQuery(BaseModel):
    search: str | None = None
    status: CustomerStatus | None = None
    registered_from: date | None = None
    registered_to: date | None = None
    location: str | None = None
    page: int = Field(default=1, ge=1)
    page_size: int = 10

    @field_validator("search", "location")
    @classmethod
    def strip_optional_filter(cls, value: str | None) -> str | None:
        return _optional_text(value)

    @field_validator("page_size")
    @classmethod
    def validate_page_size(cls, value: int) -> int:
        if value not in ALLOWED_PAGE_SIZES:
            raise ValueError("page_size must be 10, 25, 50, or 100")
        return value


class CustomerBulkDelete(BaseModel):
    ids: list[int] = Field(min_length=1)
