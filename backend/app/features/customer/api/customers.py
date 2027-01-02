from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import ValidationError
from sqlalchemy.engine import Engine

from app.features.customer.models.customer import (
    CustomerBulkDelete,
    CustomerCategory,
    CustomerCreate,
    CustomerListQuery,
    CustomerListResponse,
    CustomerOut,
    CustomerStatus,
    CustomerUpdate,
)
from app.features.customer.service import customers as customer_service
from app.runtime import get_engine

router = APIRouter(prefix="/api/customers", tags=["customers"])


def _not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")


@router.get("", response_model=CustomerListResponse)
def list_customers(
    search: str | None = None,
    status_filter: Annotated[CustomerStatus | None, Query(alias="status")] = None,
    category: CustomerCategory | None = None,
    registered_from: date | None = None,
    registered_to: date | None = None,
    location: str | None = None,
    page: int = 1,
    page_size: int = 10,
    engine: Engine = Depends(get_engine),
) -> CustomerListResponse:
    try:
        query = CustomerListQuery(
            search=search,
            status=status_filter,
            category=category,
            registered_from=registered_from,
            registered_to=registered_to,
            location=location,
            page=page,
            page_size=page_size,
        )
    except ValidationError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid customer list query") from exc
    return customer_service.list_customers(engine, query)


@router.post("", response_model=CustomerOut, status_code=status.HTTP_201_CREATED)
def create_customer(
    payload: CustomerCreate,
    engine: Engine = Depends(get_engine),
) -> CustomerOut:
    return customer_service.create_customer(engine, payload)


@router.post("/bulk-delete", status_code=status.HTTP_204_NO_CONTENT)
def bulk_delete_customers(
    payload: CustomerBulkDelete,
    engine: Engine = Depends(get_engine),
) -> None:
    try:
        customer_service.bulk_delete_customers(engine, payload)
    except customer_service.CustomerNotFoundError as exc:
        raise _not_found() from exc


@router.get("/{customer_id}", response_model=CustomerOut)
def get_customer(
    customer_id: int,
    engine: Engine = Depends(get_engine),
) -> CustomerOut:
    try:
        return customer_service.get_customer(engine, customer_id)
    except customer_service.CustomerNotFoundError as exc:
        raise _not_found() from exc


@router.put("/{customer_id}", response_model=CustomerOut)
def update_customer(
    customer_id: int,
    payload: CustomerUpdate,
    engine: Engine = Depends(get_engine),
) -> CustomerOut:
    try:
        return customer_service.update_customer(engine, customer_id, payload)
    except customer_service.CustomerNotFoundError as exc:
        raise _not_found() from exc


@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(
    customer_id: int,
    engine: Engine = Depends(get_engine),
) -> None:
    try:
        customer_service.delete_customer(engine, customer_id)
    except customer_service.CustomerNotFoundError as exc:
        raise _not_found() from exc
