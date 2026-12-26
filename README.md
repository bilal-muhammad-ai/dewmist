# DewMist

Starter app with a FastAPI backend, React + Vite frontend, and PostgreSQL.

## Stack

- Backend: FastAPI, SQLAlchemy, Pydantic
- Frontend: React 19, Vite, TypeScript, Tailwind CSS
- Database: PostgreSQL 16
- Local orchestration: Docker Compose

## Quick start

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- API health: http://localhost:8000/health

The frontend proxies `/health` to the API. A healthy stack shows **API healthy** on the home page.

## Seed a local user

Set `AUTH_SEED_USERNAME` and `AUTH_SEED_PASSWORD` in `.env` before starting
Compose. Once the API is healthy, run:

```bash
docker compose exec api python -m app.seed.user
```

The API creates the auth tables on startup but does not seed a user. The command
does nothing if either the username or password is missing and does not change
any existing user with the configured username.

## Run auth API tests

These tests mock the auth service and do not require PostgreSQL or Docker.
From the repository root, run:

```bash
cd backend
python -m pip install -e '.[test]'
python -m pytest app/features/user/api/test
```

## Environment

Copy `.env.example` to `.env`. Do not commit `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string for local API runs |
| `CORS_ORIGINS` | Allowed browser origins for the API |
| `VITE_API_PROXY_TARGET` | Vite proxy target used by the frontend container |
| `AUTH_SEED_USERNAME` | Username used by the manual seed command |
| `AUTH_SEED_PASSWORD` | Password used by the manual seed command |
| `AUTH_SEED_DISPLAY_NAME` | Optional display name used by the manual seed command |
