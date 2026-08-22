# Backend Development Log

**Owner**: Digvijay
**Started**: 2026-08-22

---

## Log Format

Each entry follows this structure:

```
### YYYY-MM-DD — Brief title

**Phase**: Phase N — Name
**Tasks completed**: List of task IDs from implementation-plan-backend.md
**Files changed**: List of files created/modified
**Decisions made**: Any decisions or deviations from the plan
**Blockers**: Any issues encountered
**Next**: What to do next
```

---

## Entries

### 2026-08-22 — Project Initialization

**Phase**: Pre-implementation
**Tasks completed**:
- Initial project scaffolding (FastAPI app, Dockerfile, compose.yaml, pyproject.toml)
- Health endpoint (`GET /health`) implemented and tested
- ADR-001 (Component Independence) documented
- Backend blueprint and documentation generated

**Files changed**:
- `app/main.py` — FastAPI app with health endpoint
- `app/__init__.py` — Package init
- `tests/test_main.py` — Health endpoint test
- `Dockerfile` — Python 3.12 slim with uv
- `compose.yaml` — Backend service
- `pyproject.toml` — Dependencies (fastapi, psycopg, pydantic, sqlalchemy, uvicorn, httpx)
- `.env.example` — APP_ENV, DATABASE_URL
- `.gitignore` — Standard Python ignores
- `docs/adr-backend.md` — Architecture decisions
- `docs/implementation-plan-backend.md` — Full implementation plan
- `docs/roadmap-backend.md` — Backend roadmap
- `docs/logs-backend.md` — This file

**Decisions made**:
- Adopted three-layer architecture (Route → Service → Repository)
- Chose JWT bearer tokens for authentication (ADR-003)
- Chose parameterized SQL via psycopg over ORM (ADR-002)
- Trip status will be computed, not stored (ADR-005)

**Blockers**: None

**Next**: Phase 1 — Project Foundation (directory structure, config, DB connection, exceptions, CORS)

---

### 2026-08-22 — Phase 1: Project Foundation

**Phase**: Phase 1 — Project Foundation
**Tasks completed**: 
- 1.1 Created directory structure
- 1.2 Added auth dependencies to pyproject.toml
- 1.3 `uv sync` ready to be run by user
- 1.4 Created Settings class in `app/core/config.py`
- 1.5 Created db connection pool in `app/db/connection.py`
- 1.6 Created custom exceptions in `app/core/exceptions.py`
- 1.7 Wired exception handlers and CORS in `app/main.py`
- 1.8 Updated `.env.example` and `.env`

**Files changed**:
- `pyproject.toml`
- `app/core/config.py` (new)
- `app/core/exceptions.py` (new)
- `app/db/connection.py` (new)
- `app/main.py`
- `.env.example`, `.env`

**Decisions made**:
- Added `psycopg[pool]` to properly support async connection pooling.

**Blockers**: None.
**Next**: Phase 2 — Authentication (JWT logic, user schemas, User repo, auth routes).

---

### 2026-08-22 — Phase 2: Authentication

**Phase**: Phase 2 — Authentication
**Tasks completed**: 
- 2.1 Implemented password hashing and JWT utilities
- 2.2 Created auth and user Pydantic schemas
- 2.3 Created error schema
- 2.4 Implemented UserRepository with raw SQL execution
- 2.5 Implemented AuthService for registration/login
- 2.6 Created auth dependency `get_current_user`
- 2.7 Created auth routes
- 2.8 Registered auth router in main.py
- 2.9 Wrote auth tests using mocked db (`pytest-mock`)

**Files changed**:
- `pyproject.toml` (added pytest-mock)
- `app/core/security.py` (new)
- `app/schemas/error.py` (new)
- `app/schemas/user.py` (new)
- `app/schemas/auth.py` (new)
- `app/repositories/user_repository.py` (new)
- `app/services/auth_service.py` (new)
- `app/dependencies/auth.py` (new)
- `app/api/routes/auth.py` (new)
- `app/main.py` (updated router)
- `tests/conftest.py` (new)
- `tests/test_auth.py` (new)

**Decisions made**:
- Used `pytest-mock` to avoid requiring a live Postgres instance for route logic testing.

**Blockers**: None.
**Next**: Phase 3 — Trip CRUD.

---

### 2026-08-22 — Phase 3: Trip CRUD

**Phase**: Phase 3 — Trip CRUD
**Tasks completed**: 
- 3.1 Created Trip Pydantic schemas (create, update, responses)
- 3.2 Implemented TripRepository for DB interaction
- 3.3 Implemented TripService (status computation, ownership, validation)
- 3.4 Created Trip API routes
- 3.5 Registered trip router in main.py
- 3.6 Wrote trip tests

**Files changed**:
- `app/schemas/trip.py` (new)
- `app/repositories/trip_repository.py` (new)
- `app/services/trip_service.py` (new)
- `app/api/routes/trips.py` (new)
- `app/main.py` (updated router)
- `tests/test_trips.py` (new)

**Decisions made**:
- Enforced date logic in `TripService`: `end_date` must not be before `start_date`.
- Handled the trip `status` as a computed property in the service layer, mapped from the current date.

**Blockers**: None.
**Next**: Phase 4 — Itinerary (Sections + Activities).

---

### 2026-08-22 — Phase 4: Itinerary (Sections & Activities)

**Phase**: Phase 4 — Itinerary
**Tasks completed**: 
- 4.1 Created Section, Activity, and Budget schemas.
- 4.2 Implemented SectionRepository and ActivityRepository.
- 4.3 Implemented SectionService and ActivityService with hierarchical ownership checks (Activity -> Section -> Trip -> User).
- 4.4 Created `sections.py` and `activities.py` route handlers.
- 4.5 Added `/api/trips/{trip_id}/itinerary` and `/api/trips/{trip_id}/budget` endpoints to `TripService` for aggregated data retrieval.
- 4.6 Registered new routers in `main.py`.
- 4.7 Wrote unit tests in `test_sections.py` and `test_activities.py`.

**Files changed**:
- `app/schemas/section.py`, `app/schemas/activity.py`, `app/schemas/budget.py` (new)
- `app/repositories/section_repository.py`, `app/repositories/activity_repository.py` (new)
- `app/services/section_service.py`, `app/services/activity_service.py` (new)
- `app/api/routes/sections.py`, `app/api/routes/activities.py` (new)
- `app/api/routes/trips.py` (updated)
- `app/services/trip_service.py` (updated)
- `app/main.py` (updated router)
- `tests/test_sections.py`, `tests/test_activities.py` (new)

**Decisions made**:
- Calculated `itinerary` and `budget` dynamically in `TripService` by aggregating `Section` and `Activity` records on the fly, eliminating the need to store aggregate values in the database. 
- Implemented hierarchical permission validation: editing an activity validates ownership up the tree through the section to the trip.

**Blockers**: None.
**Next**: Phase 5 — Collaboration (Sharing).

### 2026-08-22 — Phase 5 & 6: Discovery, Profile, Community & Dashboard

**Phase**: Phase 5 & 6
**Tasks completed**: 
- Implemented discovery services (City and Activity searching/filtering).
- Implemented user profile and saved cities schemas/endpoints.
- Implemented community features (post creation and listing).
- Created dashboard aggregation service.
- Implemented `GET /api/trips/calendar`.
- Added mock data tests (`pytest-mock`) for all corresponding endpoints.

**Files changed**:
- `app/schemas/city.py`, `app/schemas/discovery_activity.py`, `app/schemas/saved_city.py`, `app/schemas/community_post.py`, `app/schemas/dashboard.py` (new)
- `app/repositories/*` and `app/services/*` corresponding to new schemas
- `app/api/routes/*` for discovery, community, dashboard, and users
- `tests/*` for discovery, community, dashboard, and users

**Decisions made**:
- Rolled phases 5 and 6 together for faster, iterative implementation of related endpoints.

**Blockers**: None.
**Next**: Phase 7 & 8 — Integration & Demo Hardening.

---

### 2026-08-22 — Phase 7 & 8: Integration & Demo Hardening

**Phase**: Phase 7 & 8
**Tasks completed**: 
- Reverted `compose.yaml` database additions because PostgreSQL is handled in a separate branch.
- Fully mapped the testing suite to use `pytest-mock`, fulfilling database isolation requirements.
- Implemented optional `/api/admin/analytics` route.
- Performed a final documentation pass (Updated `roadmap-backend.md`, `logs-backend.md`, and added `README.md`).

**Files changed**:
- `app/api/routes/admin.py` (new)
- `app/main.py` (updated)
- `README.md` (new)
- `docs/roadmap-backend.md` (updated)
- `docs/logs-backend.md` (updated)
- `task.md` (updated)

**Decisions made**:
- Testing relies 100% on `pytest-mock` to avoid dependencies on real PostgreSQL instances for unit tests, ensuring robust offline/isolated testing.

**Blockers**: None.
**Status**: Backend implementation complete.

---

*End of Development Logs.*
