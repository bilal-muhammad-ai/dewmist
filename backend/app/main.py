from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api import private_api
from app.features.customer.models.tables import create_customer_tables
from app.features.user.api.auth import router as auth_router
from app.features.user.models.tables import create_auth_tables
from app.runtime import get_engine, get_settings


settings = get_settings()

app = FastAPI(title="DewMist", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(private_api)


@app.on_event("startup")
def startup() -> None:
    with get_engine().begin() as connection:
        create_auth_tables(connection)
        create_customer_tables(connection)


@app.get("/health")
def health() -> dict[str, str]:
    with get_engine().connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "ok"}
