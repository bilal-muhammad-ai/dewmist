from __future__ import annotations

import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.engine import Engine

router = APIRouter(prefix="/api/auth", tags=["auth"])

TOKEN_BYTES = 32
PBKDF2_ROUNDS = 120_000
SESSION_HOURS = 12
REMEMBER_DAYS = 30


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=1, max_length=200)
    remember_me: bool = False


class UserOut(BaseModel):
    id: int
    username: str
    display_name: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_at: str
    user: UserOut


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def hash_password(password: str, salt: str | None = None) -> str:
    salt_value = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt_value.encode("utf-8"),
        PBKDF2_ROUNDS,
    ).hex()
    return f"{salt_value}${digest}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, _digest = stored.split("$", 1)
    except ValueError:
        return False
    candidate = hash_password(password, salt)
    return hmac.compare_digest(candidate, stored)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def get_engine() -> Engine:
    from app.main import get_engine as main_get_engine

    return main_get_engine()


def init_auth_schema(engine: Engine) -> None:
    with engine.begin() as connection:
        connection.execute(
            text(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    username VARCHAR(120) UNIQUE NOT NULL,
                    display_name VARCHAR(160) NOT NULL,
                    password_hash VARCHAR(255) NOT NULL,
                    is_active BOOLEAN NOT NULL DEFAULT TRUE,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
                """
            )
        )
        connection.execute(
            text(
                """
                CREATE TABLE IF NOT EXISTS auth_sessions (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    token_hash VARCHAR(64) UNIQUE NOT NULL,
                    expires_at TIMESTAMPTZ NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
                """
            )
        )

        seed_username = os.getenv("AUTH_SEED_USERNAME", "").strip()
        seed_password = os.getenv("AUTH_SEED_PASSWORD", "")
        seed_name = os.getenv("AUTH_SEED_DISPLAY_NAME", "Dew Mist Admin").strip() or "Dew Mist Admin"
        if seed_username and seed_password:
            existing = connection.execute(
                text("SELECT id FROM users WHERE username = :username"),
                {"username": seed_username},
            ).first()
            if existing is None:
                connection.execute(
                    text(
                        """
                        INSERT INTO users (username, display_name, password_hash)
                        VALUES (:username, :display_name, :password_hash)
                        """
                    ),
                    {
                        "username": seed_username,
                        "display_name": seed_name,
                        "password_hash": hash_password(seed_password),
                    },
                )


def _user_from_row(row: Any) -> UserOut:
    return UserOut(id=row.id, username=row.username, display_name=row.display_name)


def get_current_user(
    authorization: str | None = Header(default=None),
    engine: Engine = Depends(get_engine),
) -> UserOut:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    with engine.begin() as connection:
        row = connection.execute(
            text(
                """
                SELECT users.id, users.username, users.display_name, auth_sessions.expires_at
                FROM auth_sessions
                JOIN users ON users.id = auth_sessions.user_id
                WHERE auth_sessions.token_hash = :token_hash
                  AND users.is_active = TRUE
                """
            ),
            {"token_hash": hash_token(token)},
        ).first()

        if row is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")

        expires_at = row.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at <= _utcnow():
            connection.execute(
                text("DELETE FROM auth_sessions WHERE token_hash = :token_hash"),
                {"token_hash": hash_token(token)},
            )
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired")

        return _user_from_row(row)


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, engine: Engine = Depends(get_engine)) -> LoginResponse:
    identifier = payload.username.strip()
    with engine.begin() as connection:
        row = connection.execute(
            text(
                """
                SELECT id, username, display_name, password_hash, is_active
                FROM users
                WHERE username = :username
                """
            ),
            {"username": identifier},
        ).first()

        if row is None or not row.is_active or not verify_password(payload.password, row.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials",
            )

        token = secrets.token_urlsafe(TOKEN_BYTES)
        lifetime = timedelta(days=REMEMBER_DAYS) if payload.remember_me else timedelta(hours=SESSION_HOURS)
        expires_at = _utcnow() + lifetime
        connection.execute(
            text(
                """
                INSERT INTO auth_sessions (user_id, token_hash, expires_at)
                VALUES (:user_id, :token_hash, :expires_at)
                """
            ),
            {
                "user_id": row.id,
                "token_hash": hash_token(token),
                "expires_at": expires_at,
            },
        )

    return LoginResponse(
        access_token=token,
        expires_at=expires_at.isoformat(),
        user=UserOut(id=row.id, username=row.username, display_name=row.display_name),
    )


@router.get("/me", response_model=UserOut)
def me(user: UserOut = Depends(get_current_user)) -> UserOut:
    return user


@router.post("/logout")
def logout(
    authorization: str | None = Header(default=None),
    engine: Engine = Depends(get_engine),
) -> dict[str, str]:
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        if token:
            with engine.begin() as connection:
                connection.execute(
                    text("DELETE FROM auth_sessions WHERE token_hash = :token_hash"),
                    {"token_hash": hash_token(token)},
                )
    return {"status": "ok"}
