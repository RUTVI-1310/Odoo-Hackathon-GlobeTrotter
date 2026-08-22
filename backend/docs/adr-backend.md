# Architecture Decision Records — Backend

---

## ADR-001: Component Independence

### Status

Accepted

### Context

The hackathon is divided into independent frontend (Rutvi), backend (Digvijay), and database (Heer/Tanish) components. Each branch must be developable and testable in isolation before integration.

### Decision

The backend component will remain independently executable and testable during development. Mock data and in-memory fixtures will be used when the database is unavailable.

### Consequences

- Component development remains independent across all three branches.
- Backend tests can run without a live PostgreSQL instance (unit tests mock repositories).
- Integration is deferred until Phase 7 of the roadmap.
- Coordination contracts (`api-contract.md`, `database-contract.md`) serve as the integration interface.

---

## ADR-002: No ORM — Parameterized SQL via psycopg

### Status

Accepted

### Context

The project includes `sqlalchemy` and `psycopg[binary]` in `pyproject.toml`. The database schema is owned by Heer/Tanish, not the backend. Using a full ORM (SQLAlchemy declarative models) would require the backend to duplicate the database schema in Python model classes, creating a synchronization burden.

### Decision

Use `psycopg` directly with parameterized SQL queries (`$1, $2, ...`) in the repository layer. SQLAlchemy may be used only as a connection engine if needed, but no ORM model classes (`Base`, `Column`, `relationship`) will be created. All SQL lives exclusively in repository files.

### Alternatives Considered

| Alternative | Reason Rejected |
|-------------|----------------|
| SQLAlchemy ORM (declarative models) | Duplicates DB schema ownership; adds sync overhead for a hackathon |
| Raw SQL in route handlers | Violates separation of concerns; SQL leaks into API layer |
| SQLAlchemy Core (table objects without ORM) | Acceptable but adds abstraction without clear benefit given the small schema |

### Consequences

- The backend defines a **data contract** (what columns/types it needs), not the DDL.
- Repository methods contain all SQL. No SQL exists in routes or services.
- All queries use parameterized placeholders — never string interpolation.
- The database team can change column order, add columns, or modify constraints without breaking the backend, as long as the contracted columns remain.
- Developers must write SQL directly, which is faster for a hackathon but requires care with query correctness.

---

## ADR-003: JWT Bearer Token Authentication

### Status

Accepted

### Context

The PDF specifies a Login/Signup screen (Feature 1) with email and password fields. The PNG confirms this with Screen 1 (Login) and Screen 2 (Registration). The backend must authenticate users and protect endpoints.

### Decision

Use JWT (JSON Web Tokens) as Bearer tokens in the `Authorization` header. Tokens are issued on login/register and validated on every protected endpoint via a FastAPI dependency.

| Property | Value |
|----------|-------|
| Token type | JWT (HS256) |
| Transport | `Authorization: Bearer <token>` header |
| Expiry | 24 hours |
| Signing secret | `JWT_SECRET` environment variable |
| Password hashing | bcrypt via `passlib` |
| Refresh tokens | Not implemented (unnecessary for hackathon) |

### Alternatives Considered

| Alternative | Reason Rejected |
|-------------|----------------|
| Session cookies | Requires server-side session storage; CSRF concerns; more complex for REST API |
| OAuth2 with refresh tokens | Over-engineered for a hackathon; adds token rotation complexity |
| API keys | Not suitable for user authentication |
| No authentication | PDF explicitly requires login/signup |

### Consequences

- Frontend stores the JWT (e.g., `localStorage`) and sends it with every request.
- Backend has a `get_current_user` dependency that decodes the token and fetches the user.
- 24-hour expiry means users won't need to re-login during a demo session.
- No refresh flow — if token expires, user logs in again.
- `JWT_SECRET` must never be committed to source control.

---

## ADR-004: Three-Layer Backend Architecture (Route → Service → Repository)

### Status

Accepted

### Context

The backend needs a clear structure that separates HTTP concerns from business logic from database access. This is critical for testability (mock repositories in service tests) and for maintaining the ownership boundary (repositories own SQL, routes own HTTP).

### Decision

Adopt a three-layer architecture:

```
API Route  →  Service  →  Repository  →  PostgreSQL
```

| Layer | Responsibility | Does NOT do |
|-------|---------------|-------------|
| **Route** | HTTP routing, Pydantic validation, auth injection, status codes, response serialization | Business logic, SQL |
| **Service** | Business rules, orchestration, permission checks, transaction coordination | HTTP concerns, SQL |
| **Repository** | Parameterized SQL, query execution, result mapping | Business logic, HTTP |

### Consequences

- Each layer can be tested independently (routes with TestClient, services with mocked repos, repos with a test DB).
- New endpoints follow a predictable pattern: schema → route → service → repository.
- Slight overhead vs. putting everything in routes, but the separation pays off immediately when multiple endpoints share business logic (e.g., ownership checks).
- No unnecessary additional layers (controllers, DTOs, mappers) — three layers is the minimum viable separation.

---

## ADR-005: Computed Trip Status (Not Stored)

### Status

Accepted

### Context

The PNG (Screen 6 — Trip Listing) shows trips categorized as "Ongoing", "Upcoming", and "Completed". The PDF (Feature 4) describes trip cards with status-based organization. The question is whether `status` should be a stored column in the `trips` table or computed at query time.

### Decision

Trip status is **computed in the service layer** based on `start_date`, `end_date`, and the current date. It is NOT stored in the database.

| Condition | Status |
|-----------|--------|
| `today < start_date` | `upcoming` |
| `start_date <= today <= end_date` | `ongoing` |
| `today > end_date` | `completed` |

### Alternatives Considered

| Alternative | Reason Rejected |
|-------------|----------------|
| Stored `status` column | Requires a cron job or trigger to update status daily; stale data risk |
| Database computed column | Database team's implementation detail; backend shouldn't dictate this |

### Consequences

- No stale status data — always accurate based on current date.
- Filtering by status requires date-based WHERE clauses rather than `WHERE status = $1`.
- The database team does NOT need to add a `status` column.
- Slightly more complex SQL for status filtering, but avoids synchronization problems entirely.

---

## ADR-006: Consistent Error Response Format

### Status

Accepted

### Context

The frontend needs predictable error responses to display appropriate messages. FastAPI has built-in validation error handling (422) but custom errors need a consistent shape.

### Decision

All API errors return JSON with a `detail` field:

```json
{
  "detail": "Human-readable error message"
}
```

Custom exception classes (`NotFoundError`, `ForbiddenError`, `ConflictError`) are caught by a global exception handler in `main.py`. Internal details (SQL, stack traces, credentials) are never exposed.

### Consequences

- Frontend can always read `response.data.detail` for error messages.
- Validation errors (422) use Pydantic's native format with `loc`, `msg`, `type` fields.
- A generic 500 handler ensures unexpected errors return `{"detail": "Internal server error"}` rather than leaking internals.

---

## ADR-007: Docker Compose with Database Service

### Status

Proposed

### Context

The existing `compose.yaml` defines only the backend container and connects to `host.docker.internal:5432`. For full integration, the database should also be a Docker service so the entire stack can start with `docker compose up`.

### Decision

Update `compose.yaml` to include a `database` service (PostgreSQL 16 Alpine) alongside the backend. The backend connects to `database:5432` (Docker service name) instead of `host.docker.internal`. Add health checks so the backend waits for PostgreSQL to be ready.

### Consequences

- `docker compose up` starts both backend and database.
- No dependency on a local PostgreSQL installation.
- Database data persists in a named Docker volume (`pgdata`).
- The database team can add initialization scripts via a `docker-entrypoint-initdb.d` mount if needed.
- When running outside Docker (e.g., local development), the `.env` file uses `localhost:5432` instead.
