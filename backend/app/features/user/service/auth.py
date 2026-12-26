import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import select, text
from sqlalchemy.engine import Connection, Engine, Row
from sqlalchemy.orm import Session

from app.features.user.config.auth import PBKDF2_ROUNDS, REMEMBER_DAYS, SESSION_HOURS, TOKEN_BYTES
from app.features.user.models.auth import LoginRequest, LoginResponse, UserOut
from app.features.user.models.persistence import AuthSession, User


class InvalidCredentialsError(Exception):
    """The supplied credentials do not belong to an active user."""


class InvalidSessionError(Exception):
    """The bearer token does not belong to an active user's session."""


class ExpiredSessionError(Exception):
    """The bearer token belongs to an expired session."""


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


def _user_from_row(row: Row[Any]) -> UserOut:
    return UserOut(id=row.id, username=row.username, display_name=row.display_name)


def _delete_session(connection: Connection, token_hash: str) -> None:
    connection.execute(
        text("DELETE FROM auth_sessions WHERE token_hash = :token_hash"),
        {"token_hash": token_hash},
    )


def get_current_user(engine: Engine, token: str) -> UserOut:
    token_hash = hash_token(token)
    with Session(engine) as session, session.begin():
        row = session.execute(
            select(User.id, User.username, User.display_name, AuthSession.expires_at)
            .select_from(AuthSession)
            .join(User, User.id == AuthSession.user_id)
            .where(AuthSession.token_hash == token_hash, User.is_active.is_(True))
        ).first()

        if row is None:
            raise InvalidSessionError

        expires_at = row.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at <= _utcnow():
            _delete_session(session.connection(), token_hash)
            raise ExpiredSessionError

        return _user_from_row(row)


def login(engine: Engine, payload: LoginRequest) -> LoginResponse:
    identifier = payload.username.strip()
    with Session(engine) as session, session.begin():
        row = session.execute(
            select(User.id, User.username, User.display_name, User.password_hash, User.is_active)
            .where(User.username == identifier)
        ).first()

        if row is None or not row.is_active or not verify_password(payload.password, row.password_hash):
            raise InvalidCredentialsError

        token = secrets.token_urlsafe(TOKEN_BYTES)
        lifetime = timedelta(days=REMEMBER_DAYS) if payload.remember_me else timedelta(hours=SESSION_HOURS)
        expires_at = _utcnow() + lifetime
        session.add(
            AuthSession(
                user_id=row.id,
                token_hash=hash_token(token),
                expires_at=expires_at,
            )
        )

    return LoginResponse(
        access_token=token,
        expires_at=expires_at.isoformat(),
        user=_user_from_row(row),
    )


def logout(engine: Engine, token: str) -> None:
    with engine.begin() as connection:
        _delete_session(connection, hash_token(token))
