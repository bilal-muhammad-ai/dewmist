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

## Environment

Copy `.env.example` to `.env`. Do not commit `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string for local API runs |
| `CORS_ORIGINS` | Allowed browser origins for the API |
| `VITE_API_PROXY_TARGET` | Vite proxy target used by the frontend container |
