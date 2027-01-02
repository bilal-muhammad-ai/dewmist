from datetime import datetime, timezone
from unittest.mock import create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api import private_api
from app.features.customer.models.customer import (
    CustomerBulkDelete,
    CustomerCreate,
    CustomerListQuery,
    CustomerListResponse,
    CustomerOut,
    CustomerSummary,
    CustomerUpdate,
)
from app.features.customer.service import customers
from app.features.user.models.auth import UserOut
from app.features.user.service import auth
from app.runtime import get_engine

USER = UserOut(id=1, username="fixture-user", display_name="Fixture User")
TOKEN = "fixture-token"
BEARER = {"Authorization": f"Bearer {TOKEN}"}
NOW = datetime(2026, 12, 27, 6, 0, tzinfo=timezone.utc)
CUSTOMER = CustomerOut(
    id=1,
    name="Amina Khan",
    phone_number="03001234567",
    alternative_phone="03007654321",
    category="residential",
    street_address="12 Street 4",
    ward_name="Ward 3",
    house_number="12",
    notes="Prefers morning delivery",
    delivery_instructions="Call before delivery",
    preferred_delivery_time="morning",
    status="active",
    created_at=NOW,
    updated_at=NOW,
)
LIST_RESPONSE = CustomerListResponse(
    items=[CUSTOMER],
    total=1,
    page=1,
    page_size=10,
    summary=CustomerSummary(total=1, active=1, inactive=0),
)
PAYLOAD = {
    "name": "Amina Khan",
    "phone_number": "03001234567",
    "alternative_phone": "03007654321",
    "category": "residential",
    "street_address": "12 Street 4",
    "ward_name": "Ward 3",
    "house_number": "12",
    "notes": "Prefers morning delivery",
    "delivery_instructions": "Call before delivery",
    "preferred_delivery_time": "morning",
    "status": "active",
}


@pytest.fixture
def api(monkeypatch):
    app = FastAPI()
    app.include_router(private_api)
    engine = object()
    app.dependency_overrides[get_engine] = lambda: engine

    auth_service = {"get_current_user": create_autospec(auth.get_current_user)}
    auth_service["get_current_user"].return_value = USER
    monkeypatch.setattr(auth, "get_current_user", auth_service["get_current_user"])

    service = {}
    for name in (
        "list_customers",
        "get_customer",
        "create_customer",
        "update_customer",
        "delete_customer",
        "bulk_delete_customers",
    ):
        service[name] = create_autospec(getattr(customers, name))
        monkeypatch.setattr(customers, name, service[name])

    with TestClient(app) as client:
        yield client, service, engine, auth_service


def test_list_customers_returns_records(api):
    client, service, engine, _ = api
    service["list_customers"].return_value = LIST_RESPONSE

    response = client.get("/api/customers", headers=BEARER)

    assert response.status_code == 200
    assert response.json() == LIST_RESPONSE.model_dump(mode="json")
    service["list_customers"].assert_called_once()
    called_engine, query = service["list_customers"].call_args.args
    assert called_engine is engine
    assert query == CustomerListQuery()


def test_list_customers_passes_filters(api):
    client, service, engine, _ = api
    service["list_customers"].return_value = LIST_RESPONSE

    response = client.get(
        "/api/customers",
        headers=BEARER,
        params={
            "search": "Amina",
            "status": "inactive",
            "category": "shop",
            "registered_from": "2026-12-01",
            "registered_to": "2026-12-29",
            "location": "Ward 3",
            "page": 2,
            "page_size": 25,
        },
    )

    assert response.status_code == 200
    query = service["list_customers"].call_args.args[1]
    assert query.search == "Amina"
    assert query.status == "inactive"
    assert query.category == "shop"
    assert str(query.registered_from) == "2026-12-01"
    assert query.page == 2
    assert query.page_size == 25
    service["list_customers"].assert_called_once()
    assert service["list_customers"].call_args.args[0] is engine


def test_list_customers_rejects_invalid_page_size(api):
    client, service, _, _ = api

    response = client.get("/api/customers", headers=BEARER, params={"page_size": 15})

    assert response.status_code == 422
    service["list_customers"].assert_not_called()


def test_create_customer_returns_created_record(api):
    client, service, engine, _ = api
    service["create_customer"].return_value = CUSTOMER

    response = client.post("/api/customers", json=PAYLOAD, headers=BEARER)

    assert response.status_code == 201
    assert response.json() == CUSTOMER.model_dump(mode="json")
    service["create_customer"].assert_called_once_with(engine, CustomerCreate(**PAYLOAD))


def test_get_customer_returns_record(api):
    client, service, engine, _ = api
    service["get_customer"].return_value = CUSTOMER

    response = client.get("/api/customers/1", headers=BEARER)

    assert response.status_code == 200
    assert response.json() == CUSTOMER.model_dump(mode="json")
    service["get_customer"].assert_called_once_with(engine, 1)


def test_update_customer_returns_updated_record(api):
    client, service, engine, _ = api
    service["update_customer"].return_value = CUSTOMER

    response = client.put("/api/customers/1", json=PAYLOAD, headers=BEARER)

    assert response.status_code == 200
    assert response.json() == CUSTOMER.model_dump(mode="json")
    service["update_customer"].assert_called_once_with(engine, 1, CustomerUpdate(**PAYLOAD))


def test_delete_customer_returns_no_content(api):
    client, service, engine, _ = api

    response = client.delete("/api/customers/1", headers=BEARER)

    assert response.status_code == 204
    assert response.content == b""
    service["delete_customer"].assert_called_once_with(engine, 1)


def test_bulk_delete_customers_returns_no_content(api):
    client, service, engine, _ = api

    response = client.post("/api/customers/bulk-delete", json={"ids": [1, 2]}, headers=BEARER)

    assert response.status_code == 204
    service["bulk_delete_customers"].assert_called_once_with(engine, CustomerBulkDelete(ids=[1, 2]))


@pytest.mark.parametrize(
    "payload",
    [
        {**PAYLOAD, "name": ""},
        {**PAYLOAD, "phone_number": ""},
        {**PAYLOAD, "street_address": ""},
        {**PAYLOAD, "ward_name": ""},
        {**PAYLOAD, "name": "   "},
        {"phone_number": PAYLOAD["phone_number"], "street_address": PAYLOAD["street_address"], "ward_name": PAYLOAD["ward_name"]},
        {**PAYLOAD, "status": "paused"},
        {key: value for key, value in PAYLOAD.items() if key != "category"},
        {**PAYLOAD, "category": ""},
        {**PAYLOAD, "category": "vip"},
        {**PAYLOAD, "preferred_delivery_time": "night"},
    ],
)
def test_create_customer_rejects_invalid_request(api, payload):
    client, service, _, _ = api

    response = client.post("/api/customers", json=payload, headers=BEARER)

    assert response.status_code == 422
    service["create_customer"].assert_not_called()


def test_create_customer_rejects_unknown_ward(api):
    client, service, _, _ = api

    response = client.post("/api/customers", json={**PAYLOAD, "ward_name": "Ward 99"}, headers=BEARER)

    assert response.status_code == 422
    service["create_customer"].assert_not_called()


@pytest.mark.parametrize(
    "payload",
    [
        {key: value for key, value in PAYLOAD.items() if key != "category"},
        {**PAYLOAD, "category": "vip"},
        {**PAYLOAD, "preferred_delivery_time": "night"},
    ],
)
def test_update_customer_rejects_invalid_request(api, payload):
    client, service, _, _ = api

    response = client.put("/api/customers/1", json=payload, headers=BEARER)

    assert response.status_code == 422
    service["update_customer"].assert_not_called()


def test_list_customers_rejects_invalid_category(api):
    client, service, _, _ = api

    response = client.get("/api/customers", headers=BEARER, params={"category": "vip"})

    assert response.status_code == 422
    service["list_customers"].assert_not_called()


@pytest.mark.parametrize(
    ("method", "path", "service_name"),
    [
        ("get", "/api/customers/99", "get_customer"),
        ("put", "/api/customers/99", "update_customer"),
        ("delete", "/api/customers/99", "delete_customer"),
    ],
)
def test_customer_routes_return_not_found(api, method, path, service_name):
    client, service, _, _ = api
    service[service_name].side_effect = customers.CustomerNotFoundError
    request = getattr(client, method)
    kwargs = {"headers": BEARER}
    if method == "put":
        kwargs["json"] = PAYLOAD

    response = request(path, **kwargs)

    assert response.status_code == 404
    assert response.json() == {"detail": "Customer not found"}


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("get", "/api/customers"),
        ("post", "/api/customers"),
        ("get", "/api/customers/1"),
        ("put", "/api/customers/1"),
        ("delete", "/api/customers/1"),
        ("post", "/api/customers/bulk-delete"),
    ],
)
def test_customer_routes_require_authentication(api, method, path):
    client, service, _, auth_service = api
    request = getattr(client, method)
    kwargs = {}
    if method in {"post", "put"}:
        if path.endswith("/bulk-delete"):
            kwargs["json"] = {"ids": [1]}
        else:
            kwargs["json"] = PAYLOAD

    response = request(path, **kwargs)

    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}
    auth_service["get_current_user"].assert_not_called()
    for mock in service.values():
        mock.assert_not_called()
