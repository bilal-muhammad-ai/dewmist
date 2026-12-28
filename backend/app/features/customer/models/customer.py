from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.features.customer.config.wards import ALLOWED_WARD_NAMES


def _require_text(value: str) -> str:
    stripped = value.strip()
    if not stripped:
        raise ValueError("must not be empty")
    return stripped


class CustomerWrite(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    phone_number: str = Field(min_length=1, max_length=40)
    street_address: str = Field(min_length=1, max_length=255)
    ward_name: str = Field(min_length=1, max_length=40)

    @field_validator("name", "phone_number", "street_address", "ward_name")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        return _require_text(value)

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
    created_at: datetime
    updated_at: datetime
