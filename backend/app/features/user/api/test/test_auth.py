from unittest.mock import create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.features.user.api.auth import router
from app.features.user.models.auth import LoginRequest, LoginResponse, UserOut
from app.features.user.service import auth
from app.runtime import get_engine

USER = UserOut(id=1, username="fixture-user", display_name="Fixture User")
CREDENTIALS = {"username": "fixture-user", "password": "fixture-password"}
TOKEN = "fixture-token"
BEARER = {"Authorization": f"Bearer {TOKEN}"}


@pytest.fixture
def api(monkeypatch):
    app = FastAPI()
    app.include_router(router)
    engine = object()
    app.dependency_overrides[get_engine] = lambda: engine

    service = {}
    for name in ("login", "get_current_user", "logout"):
        service[name] = create_autospec(getattr(auth, name))
        monkeypatch.setattr(auth, name, service[name])

    with TestClient(app) as client:
        yield client, service, engine


@pytest.mark.parametrize("remember_me", [None, False, True])
def test_login_passes_remember_me_and_returns_session(api, remember_me):
    client, service, engine = api
    expected = LoginResponse(access_token=TOKEN, expires_at="2026-12-27T00:00:00+00:00", user=USER)
    service["login"].return_value = expected
    payload = dict(CREDENTIALS)
    if remember_me is not None:
        payload["remember_me"] = remember_me

    response = client.post("/api/auth/login", json=payload)

    assert response.status_code == 200
    assert response.json() == expected.model_dump()
    service["login"].assert_called_once_with(engine, LoginRequest(**payload))


@pytest.mark.parametrize(
    "payload",
    [
        {"username": "fixture-user"},
        {**CREDENTIALS, "username": ""},
        {**CREDENTIALS, "password": ""},
    ],
)
def test_login_rejects_invalid_request(api, payload):
    client, service, _ = api

    response = client.post("/api/auth/login", json=payload)

    assert response.status_code == 422
    service["login"].assert_not_called()


def test_login_rejects_invalid_credentials(api):
    client, service, _ = api
    service["login"].side_effect = auth.InvalidCredentialsError

    response = client.post("/api/auth/login", json=CREDENTIALS)

    assert response.status_code == 401
    assert response.json() == {"detail": "Invalid credentials"}


@pytest.mark.parametrize("headers", [BEARER, {"Authorization": f"bEaReR  {TOKEN}"}])
def test_me_returns_current_user(api, headers):
    client, service, engine = api
    service["get_current_user"].return_value = USER

    response = client.get("/api/auth/me", headers=headers)

    assert response.status_code == 200
    assert response.json() == USER.model_dump()
    service["get_current_user"].assert_called_once_with(engine, TOKEN)


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Basic fixture"}, {"Authorization": "Bearer"}])
def test_me_requires_bearer_token(api, headers):
    client, service, _ = api

    response = client.get("/api/auth/me", headers=headers)

    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}
    service["get_current_user"].assert_not_called()


@pytest.mark.parametrize(
    ("error", "detail"),
    [
        (auth.InvalidSessionError, "Invalid session"),
        (auth.ExpiredSessionError, "Session expired"),
    ],
)
def test_me_rejects_invalid_or_expired_session(api, error, detail):
    client, service, _ = api
    service["get_current_user"].side_effect = error

    response = client.get("/api/auth/me", headers=BEARER)

    assert response.status_code == 401
    assert response.json() == {"detail": detail}


def test_logout_revokes_bearer_session(api):
    client, service, engine = api

    response = client.post("/api/auth/logout", headers=BEARER)

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    service["logout"].assert_called_once_with(engine, TOKEN)


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Basic fixture"}])
def test_logout_without_bearer_token_is_a_no_op(api, headers):
    client, service, _ = api

    response = client.post("/api/auth/logout", headers=headers)

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    service["logout"].assert_not_called()
