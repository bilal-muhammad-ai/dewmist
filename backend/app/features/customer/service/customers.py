from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.features.customer.models.customer import CustomerCreate, CustomerOut, CustomerUpdate
from app.features.customer.models.persistence import Customer


class CustomerNotFoundError(Exception):
    """The requested customer does not exist."""


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _to_out(customer: Customer) -> CustomerOut:
    return CustomerOut(
        id=customer.id,
        name=customer.name,
        phone_number=customer.phone_number,
        street_address=customer.street_address,
        ward_name=customer.ward_name,
        created_at=customer.created_at,
        updated_at=customer.updated_at,
    )


def _get_customer(session: Session, customer_id: int) -> Customer:
    customer = session.get(Customer, customer_id)
    if customer is None:
        raise CustomerNotFoundError
    return customer


def list_customers(engine: Engine) -> list[CustomerOut]:
    with Session(engine) as session:
        customers = session.scalars(select(Customer).order_by(Customer.id)).all()
        return [_to_out(customer) for customer in customers]


def get_customer(engine: Engine, customer_id: int) -> CustomerOut:
    with Session(engine) as session:
        return _to_out(_get_customer(session, customer_id))


def create_customer(engine: Engine, payload: CustomerCreate) -> CustomerOut:
    with Session(engine) as session, session.begin():
        customer = Customer(
            name=payload.name,
            phone_number=payload.phone_number,
            street_address=payload.street_address,
            ward_name=payload.ward_name,
        )
        session.add(customer)
        session.flush()
        session.refresh(customer)
        return _to_out(customer)


def update_customer(engine: Engine, customer_id: int, payload: CustomerUpdate) -> CustomerOut:
    with Session(engine) as session, session.begin():
        customer = _get_customer(session, customer_id)
        customer.name = payload.name
        customer.phone_number = payload.phone_number
        customer.street_address = payload.street_address
        customer.ward_name = payload.ward_name
        customer.updated_at = _utcnow()
        session.flush()
        session.refresh(customer)
        return _to_out(customer)


def delete_customer(engine: Engine, customer_id: int) -> None:
    with Session(engine) as session, session.begin():
        customer = _get_customer(session, customer_id)
        session.delete(customer)
