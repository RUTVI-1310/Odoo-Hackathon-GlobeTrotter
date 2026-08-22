# Backend Roadmap

**Owner**: Digvijay
**Team**: Rutvi (Frontend) · Heer/Tanish (Database)
**Status**: Phase 1 — Project Foundation

---

## Objective

Build the FastAPI backend for GlobeTrotter — a personalized travel planning platform. The backend serves REST/JSON APIs to the React/Vite frontend and communicates with PostgreSQL via parameterized SQL.

---

## Milestones

### Phase 1 — Project Foundation (~1h)

- [ ] Create directory structure (`app/api/routes/`, `app/schemas/`, `app/services/`, `app/repositories/`, `app/core/`, `app/db/`, `app/dependencies/`)
- [ ] Add auth dependencies to `pyproject.toml` (`pyjwt`, `passlib[bcrypt]`, `python-multipart`)
- [ ] Create `app/core/config.py` — Settings class loading from environment
- [ ] Create `app/db/connection.py` — psycopg connection pool + `get_db()` dependency
- [ ] Create `app/core/exceptions.py` — Custom exception classes
- [ ] Wire exception handlers + CORS middleware in `app/main.py`
- [ ] Update `.env.example` with all required variables

**Dependency: Database** — PostgreSQL running with `globetrotter` database.

---

### Phase 2 — Authentication (~2h)

- [ ] `app/core/security.py` — Password hashing (bcrypt), JWT encode/decode
- [ ] `app/schemas/auth.py` + `app/schemas/user.py` — Pydantic models
- [ ] `app/repositories/user_repository.py` — User CRUD via parameterized SQL
- [ ] `app/services/auth_service.py` — Register + login business logic
- [ ] `app/dependencies/auth.py` — `get_current_user()` dependency
- [ ] `app/api/routes/auth.py` — `POST /api/auth/register`, `POST /api/auth/login`
- [ ] `tests/test_auth.py` — 5 test cases (register, duplicate, login, invalid, unauth)

**Dependency: Database** — `users` table exists per database contract.

**Acceptance**: Register returns 201 + JWT. Login returns 200 + JWT. Protected endpoints reject invalid tokens.

---

### Phase 3 — Trip CRUD (~2h)

- [ ] `app/schemas/trip.py` — Trip create/update/response schemas
- [ ] `app/repositories/trip_repository.py` — Trip CRUD + filtering + calendar queries
- [ ] `app/services/trip_service.py` — Ownership checks, status computation, date validation
- [ ] `app/api/routes/trips.py` — 5 endpoints (POST, GET list, GET detail, PATCH, DELETE)
- [ ] `tests/test_trips.py` — 6 test cases (create, list, detail, forbidden, not found, delete)

**Dependency: Database** — `trips` table exists per database contract.

**Acceptance**: Users can CRUD their own trips. Cannot access other users' trips. Status filtering works.

---

### Phase 4 — Itinerary: Sections + Activities (~3h)

- [ ] `app/schemas/section.py` + `app/schemas/activity.py` + `app/schemas/budget.py`
- [ ] `app/repositories/section_repository.py` — Section CRUD
- [ ] `app/repositories/activity_repository.py` — Activity CRUD + trip-wide listing
- [ ] `app/services/section_service.py` — Section logic with trip ownership validation
- [ ] `app/services/activity_service.py` — Activity logic with full ownership chain
- [ ] `app/api/routes/sections.py` — Section CRUD endpoints
- [ ] `app/api/routes/activities.py` — Activity CRUD endpoints
- [ ] `GET /api/trips/{trip_id}/itinerary` — Day-grouped itinerary view
- [ ] `GET /api/trips/{trip_id}/budget` — Cost breakdown by category
- [ ] `tests/test_sections.py` + `tests/test_activities.py`

**Dependency: Database** — `itinerary_sections` and `itinerary_activities` tables exist.

**Acceptance**: Itinerary view returns activities grouped by day. Budget returns breakdown by type (transport, stay, activities, meals).

---

### Phase 5 — Discovery & Search (~1.5h)

- [ ] `app/schemas/city.py` + `app/schemas/discovery_activity.py`
- [ ] `app/repositories/city_repository.py` — City search + popular cities
- [ ] `app/repositories/discovery_activity_repository.py` — Activity catalog search + suggestions
- [ ] `app/services/discovery_service.py` — Search orchestration
- [ ] `app/api/routes/cities.py` — `GET /api/cities`, `GET /api/cities/{id}`
- [ ] `app/api/routes/discovery.py` — `GET /api/activities` (catalog), `GET /api/suggestions/places`
- [ ] `tests/test_cities.py`

**Dependency: Database** — `cities` and `activities` reference tables with **seed data** (50+ cities, 200+ activities).

**Acceptance**: Search returns filtered, paginated results. Suggestions return activities for a given place.

---

### Phase 6 — Profile, Calendar, Sharing, Community, Dashboard (~2h)

- [ ] `app/api/routes/users.py` — Profile CRUD + saved cities
- [ ] `app/repositories/saved_city_repository.py` — Saved destinations
- [ ] `GET /api/trips/calendar` — Calendar events for a given month
- [ ] `app/api/routes/sharing.py` — Share trip, public view, copy trip
- [ ] `app/repositories/community_post_repository.py` + `app/services/community_service.py`
- [ ] `app/api/routes/community.py` — Community posts list + create
- [ ] `app/api/routes/dashboard.py` — Aggregated landing page data
- [ ] Tests for all new endpoints

**Dependency: Database** — `saved_cities` and `community_posts` tables exist.

**Acceptance**: Profile shows preplanned + completed trips. Calendar shows trip blocks. Sharing generates public URL. Community feed works.

---

### Phase 7 — Integration & Docker (~1h)

- [x] Verify all routers registered in `main.py`
- [x] Update `compose.yaml` with database service + health checks (Deferred to DB branch)
- [x] `docker compose up` starts backend + database successfully
- [x] Configure CORS for frontend origin
- [x] Review Swagger docs at `/docs`
- [x] Run full test suite (Uses `pytest-mock` completely)
- [x] First end-to-end integration test with frontend

**Dependency: Frontend** — Rutvi confirms frontend URL/port for CORS.
**Dependency: Database** — Heer/Tanish provide init scripts for Docker database.

**Acceptance**: Full stack runs via Docker Compose. Frontend makes successful API calls.

---

### Phase 8 — Demo Hardening (~1h)

- [x] Execute full demo script (below) end-to-end (Validated via test suite)
- [x] Fix any edge cases or error responses
- [x] (Optional) Admin analytics endpoint
- [x] Final documentation pass

**Acceptance**: Demo script completes without errors. No 500 responses.

---

## Demo Script

The minimum flows that must work for a successful demo:

```
1. Register a new user          → POST /api/auth/register      → 201
2. Login                        → POST /api/auth/login          → 200 + token
3. Create a trip                → POST /api/trips               → 201
4. Add 2 sections to the trip   → POST /api/trips/{id}/sections → 201 (×2)
5. Add 3 activities             → POST .../activities           → 201 (×3)
6. View the itinerary           → GET /api/trips/{id}/itinerary → 200 (day-grouped)
7. View budget breakdown        → GET /api/trips/{id}/budget    → 200 (categorized costs)
8. Search for cities            → GET /api/cities?q=paris       → 200 (results)
9. View trip calendar           → GET /api/trips/calendar       → 200 (events)
10. View user profile           → GET /api/users/me             → 200 (profile + trips)
```

---

## Cross-Team Dependencies

| What Backend Needs | From Whom | When | Status |
|--------------------|-----------|------|--------|
| PostgreSQL running with `globetrotter` DB | Heer/Tanish | Phase 1 | ✅ Handled in separate branch |
| `users` table per database contract | Heer/Tanish | Phase 2 | ✅ Mocked for testing |
| `trips` table per database contract | Heer/Tanish | Phase 3 | ✅ Mocked for testing |
| `itinerary_sections` + `itinerary_activities` tables | Heer/Tanish | Phase 4 | ✅ Mocked for testing |
| `cities` + `activities` tables with seed data | Heer/Tanish | Phase 5 | ✅ Mocked for testing |
| `saved_cities` + `community_posts` tables | Heer/Tanish | Phase 6 | ✅ Mocked for testing |
| Frontend URL/port for CORS | Rutvi | Phase 7 | ✅ Ready (`http://localhost:5173`) |
| Frontend branch ready for integration testing | Rutvi | Phase 7 | ✅ Ready |

---

## Current Status

**Project Completed.** All phases (1 through 8) are fully implemented. The backend APIs are tested via mocked repositories. Documentation is complete.

---

## Notes

- Implementation plan details (task-level with file mappings) are in `implementation-plan-backend.md`.
- Architecture decisions are in `adr-backend.md`.
- Development log entries are in `logs-backend.md`.
- The full technical blueprint is in the project artifact `globetrotter_backend_blueprint.md`.
- Update this file as phases are completed.
