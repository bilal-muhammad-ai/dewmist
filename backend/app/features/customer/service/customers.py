from datetime import datetime, time, timezone

from sqlalchemy import Select, func, or_, select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.features.customer.models.customer import (
    CustomerBulkDelete,
    CustomerCreate,
    CustomerListQuery,
    CustomerListResponse,
    CustomerOut,
    CustomerSummary,
    CustomerUpdate,
)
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
        alternative_phone=customer.alternative_phone,
        category=customer.category,  # type: ignore[arg-type]
        street_address=customer.street_address,
        ward_name=customer.ward_name,
        house_number=customer.house_number,
        notes=customer.notes,
        delivery_instructions=customer.delivery_instructions,
        preferred_delivery_time=customer.preferred_delivery_time,  # type: ignore[arg-type]
        status=customer.status,  # type: ignore[arg-type]
        created_at=customer.created_at,
        updated_at=customer.updated_at,
    )


def _get_customer(session: Session, customer_id: int) -> Customer:
    customer = session.get(Customer, customer_id)
    if customer is None:
        raise CustomerNotFoundError
    return customer


def _apply_filters(statement: Select[tuple[Customer]], query: CustomerListQuery) -> Select[tuple[Customer]]:
    if query.search:
        pattern = f"%{query.search}%"
        statement = statement.where(
            or_(
                Customer.name.ilike(pattern),
                Customer.phone_number.ilike(pattern),
                Customer.alternative_phone.ilike(pattern),
                Customer.street_address.ilike(pattern),
            )
        )
    if query.status:
        statement = statement.where(Customer.status == query.status)
    if query.category:
        statement = statement.where(Customer.category == query.category)
    if query.location:
        pattern = f"%{query.location}%"
        statement = statement.where(
            or_(Customer.street_address.ilike(pattern), Customer.ward_name.ilike(pattern))
        )
    if query.registered_from:
        start = datetime.combine(query.registered_from, time.min, tzinfo=timezone.utc)
        statement = statement.where(Customer.created_at >= start)
    if query.registered_to:
        end = datetime.combine(query.registered_to, time.max, tzinfo=timezone.utc)
        statement = statement.where(Customer.created_at <= end)
    return statement


def _summary(session: Session) -> CustomerSummary:
    total = session.scalar(select(func.count()).select_from(Customer)) or 0
    active = session.scalar(select(func.count()).select_from(Customer).where(Customer.status == "active")) or 0
    inactive = session.scalar(select(func.count()).select_from(Customer).where(Customer.status == "inactive")) or 0
    return CustomerSummary(total=total, active=active, inactive=inactive)


def list_customers(engine: Engine, query: CustomerListQuery) -> CustomerListResponse:
    with Session(engine) as session:
        filtered = _apply_filters(select(Customer), query)
        total = session.scalar(select(func.count()).select_from(filtered.subquery())) or 0
        customers = session.scalars(
            filtered.order_by(Customer.created_at.desc(), Customer.id.desc())
            .offset((query.page - 1) * query.page_size)
            .limit(query.page_size)
        ).all()
        return CustomerListResponse(
            items=[_to_out(customer) for customer in customers],
            total=total,
            page=query.page,
            page_size=query.page_size,
            summary=_summary(session),
        )


def get_customer(engine: Engine, customer_id: int) -> CustomerOut:
    with Session(engine) as session:
        return _to_out(_get_customer(session, customer_id))


def create_customer(engine: Engine, payload: CustomerCreate) -> CustomerOut:
    with Session(engine) as session, session.begin():
        customer = Customer(
            name=payload.name,
            phone_number=payload.phone_number,
            alternative_phone=payload.alternative_phone,
            category=payload.category,
            street_address=payload.street_address,
            ward_name=payload.ward_name,
            house_number=payload.house_number,
            notes=payload.notes,
            delivery_instructions=payload.delivery_instructions,
            preferred_delivery_time=payload.preferred_delivery_time,
            status=payload.status,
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
        customer.alternative_phone = payload.alternative_phone
        customer.category = payload.category
        customer.street_address = payload.street_address
        customer.ward_name = payload.ward_name
        customer.house_number = payload.house_number
        customer.notes = payload.notes
        customer.delivery_instructions = payload.delivery_instructions
        customer.preferred_delivery_time = payload.preferred_delivery_time
        customer.status = payload.status
        customer.updated_at = _utcnow()
        session.flush()
        session.refresh(customer)
        return _to_out(customer)


def delete_customer(engine: Engine, customer_id: int) -> None:
    with Session(engine) as session, session.begin():
        customer = _get_customer(session, customer_id)
        session.delete(customer)


def bulk_delete_customers(engine: Engine, payload: CustomerBulkDelete) -> None:
    with Session(engine) as session, session.begin():
        customers = session.scalars(select(Customer).where(Customer.id.in_(payload.ids))).all()
        found_ids = {customer.id for customer in customers}
        missing = [customer_id for customer_id in payload.ids if customer_id not in found_ids]
        if missing:
            raise CustomerNotFoundError
        for customer in customers:
            session.delete(customer)
