from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.engine import Engine

from app.features.customer.models.customer import CustomerCreate, CustomerOut, CustomerUpdate
from app.features.customer.service import customers as customer_service
from app.runtime import get_engine

router = APIRouter(prefix="/api/customers", tags=["customers"])


@router.get("", response_model=list[CustomerOut])
def list_customers(
    engine: Engine = Depends(get_engine),
) -> list[CustomerOut]:
    return customer_service.list_customers(engine)


@router.post("", response_model=CustomerOut, status_code=status.HTTP_201_CREATED)
def create_customer(
    payload: CustomerCreate,
    engine: Engine = Depends(get_engine),
) -> CustomerOut:
    return customer_service.create_customer(engine, payload)


@router.get("/{customer_id}", response_model=CustomerOut)
def get_customer(
    customer_id: int,
    engine: Engine = Depends(get_engine),
) -> CustomerOut:
    try:
        return customer_service.get_customer(engine, customer_id)
    except customer_service.CustomerNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found") from exc


@router.put("/{customer_id}", response_model=CustomerOut)
def update_customer(
    customer_id: int,
    payload: CustomerUpdate,
    engine: Engine = Depends(get_engine),
) -> CustomerOut:
    try:
        return customer_service.update_customer(engine, customer_id, payload)
    except customer_service.CustomerNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found") from exc


@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(
    customer_id: int,
    engine: Engine = Depends(get_engine),
) -> None:
    try:
        customer_service.delete_customer(engine, customer_id)
    except customer_service.CustomerNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found") from exc
