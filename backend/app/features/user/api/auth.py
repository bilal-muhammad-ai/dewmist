from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.engine import Engine

from app.features.user.models.auth import LoginRequest, LoginResponse, UserOut
from app.features.user.service import auth as auth_service
from app.runtime import get_engine

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _bearer_token(authorization: str | None) -> str | None:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization.split(" ", 1)[1].strip() or None
    return None


def get_current_user(
    authorization: str | None = Header(default=None),
    engine: Engine = Depends(get_engine),
) -> UserOut:
    token = _bearer_token(authorization)
    if token is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    try:
        return auth_service.get_current_user(engine, token)
    except auth_service.InvalidSessionError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session") from exc
    except auth_service.ExpiredSessionError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired") from exc


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, engine: Engine = Depends(get_engine)) -> LoginResponse:
    try:
        return auth_service.login(engine, payload)
    except auth_service.InvalidCredentialsError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials") from exc


@router.get("/me", response_model=UserOut)
def me(user: UserOut = Depends(get_current_user)) -> UserOut:
    return user


@router.post("/logout")
def logout(
    authorization: str | None = Header(default=None),
    engine: Engine = Depends(get_engine),
) -> dict[str, str]:
    token = _bearer_token(authorization)
    if token is not None:
        auth_service.logout(engine, token)
    return {"status": "ok"}
