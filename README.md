# GlobeTrotter

GlobeTrotter is a React/Vite travel planner backed by FastAPI and PostgreSQL.

## Architecture

```text
React/Vite :5173
    ↓ REST/JSON
FastAPI :8000
    ↓ parameterized SQL
PostgreSQL :5432
```

The frontend never connects directly to PostgreSQL. Browser requests go to FastAPI, which owns authentication, validation, business logic, and database access.

## Run the complete application

Requirements: Docker Desktop with Compose enabled.

```bash
docker compose up --build
```

Open [http://localhost:5173](http://localhost:5173). The API is available at [http://localhost:8000](http://localhost:8000), with Swagger at [http://localhost:8000/docs](http://localhost:8000/docs).

On first startup PostgreSQL runs the numbered migrations in `database/migrations/` and loads the reference city and expense-category data.

## Fresh demo reset

This removes only the Compose database volume and recreates the application from scratch:

```bash
docker compose down -v
docker compose up --build
```

## Connected user flow

1. Register an account at `/register`.
2. Log in at `/login`; the JWT is stored in browser local storage.
3. Open the dashboard or trips page; data is loaded from `/api/dashboard` and `/api/trips`.
4. Create a trip; the form calls `POST /api/trips` and redirects to the persisted itinerary.
5. Open an itinerary link; the page calls `GET /api/trips/{id}/itinerary`.

The frontend API base URL defaults to `http://localhost:8000`. Set `VITE_API_URL` to use another API host.

## Useful API endpoints

| Area | Endpoint |
| --- | --- |
| Health | `GET /health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Dashboard | `GET /api/dashboard` |
| Trips | `GET/POST /api/trips`, `GET/PATCH/DELETE /api/trips/{id}` |
| Itinerary | `GET /api/trips/{id}/itinerary`, `POST /api/trips/{id}/sections` |
| Activities | `POST /api/sections/{id}/activities` |
| Cities | `GET /api/cities?q=jaipur` |
| Discovery | `GET /api/discovery/places/{city_id}/activities` |
| Community | `GET/POST /api/community/posts` |

## Local development

Frontend:

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm run dev -- --host 0.0.0.0
```

Backend:

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

For local backend development, set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGINS` in `backend/.env`. Through Compose, the backend uses the service hostname `database`, not `localhost`.

## Verification

```bash
docker compose config
docker compose build
docker compose up -d
curl http://localhost:8000/health
```

Frontend checks:

```bash
cd frontend
pnpm run build
pnpm run lint
```

The backend tests require PostgreSQL and backend environment variables. Database SQL checks are under `database/tests/` and `database/test_script.sql`.

## Project layout

```text
frontend/   React/Vite application and browser API integration
backend/    FastAPI routes, services, repositories, schemas, and auth
database/   PostgreSQL Docker image, migrations, seeds, and SQL tests
compose.yaml
README.md
```
