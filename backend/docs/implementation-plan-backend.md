# Backend Implementation Plan

**Owner**: Digvijay
**Stack**: FastAPI · psycopg · Pydantic · JWT
**Architecture**: Route → Service → Repository → Parameterized SQL → PostgreSQL

---

## Scope

The backend component is responsible for:

- FastAPI application serving REST/JSON APIs
- Pydantic request/response validation
- JWT-based authentication and authorization
- Business logic (trip status computation, ownership checks, budget aggregation)
- Repository layer with parameterized SQL for PostgreSQL interaction
- API documentation (auto-generated Swagger/OpenAPI)
- Backend-specific Docker configuration
- Backend tests (unit, API, integration)

The backend does **not** own:

- React/Vite frontend (Rutvi)
- PostgreSQL schema DDL, migrations, or seed data (Heer/Tanish)

---

## Architecture

```
HTTP Request
    ↓
API Route (app/api/routes/*.py)
    ├── Pydantic input validation
    ├── Authentication dependency (JWT)
    └── HTTP status codes + response serialization
    ↓
Service (app/services/*.py)
    ├── Business rules + orchestration
    ├── Ownership / permission checks
    └── Transaction coordination
    ↓
Repository (app/repositories/*.py)
    ├── Parameterized SQL ($1, $2, ...)
    ├── Query execution via psycopg
    └── Result mapping to dicts
    ↓
PostgreSQL
```

---

## Implementation

### Phase 1 — Project Foundation (~1h)

**Goal**: Establish project structure, configuration, database connection, and error handling.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 1.1 | Create directory structure | `app/api/routes/`, `app/schemas/`, `app/services/`, `app/repositories/`, `app/core/`, `app/db/`, `app/dependencies/` | — | [ ] |
| 1.2 | Add auth dependencies to `pyproject.toml` | `pyproject.toml` — add `pyjwt>=2.8.0`, `passlib[bcrypt]>=1.7.4`, `python-multipart>=0.0.9` | — | [ ] |
| 1.3 | Run `uv sync` | — | 1.2 | [ ] |
| 1.4 | Create Settings class with pydantic-settings | `app/core/config.py` — load `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRY_HOURS`, `CORS_ORIGINS`, `APP_ENV` from env | — | [ ] |
| 1.5 | Create database connection pool | `app/db/connection.py` — psycopg async connection pool, `get_db()` dependency | 1.4 | [ ] |
| 1.6 | Create custom exception classes | `app/core/exceptions.py` — `AppException`, `NotFoundError`, `ForbiddenError`, `ConflictError`, `UnauthorizedError` | — | [ ] |
| 1.7 | Wire exception handlers + CORS in main.py | `app/main.py` — global exception handler, CORS middleware, router includes | 1.6 | [ ] |
| 1.8 | Update `.env.example` | `.env.example` — add `JWT_SECRET`, `JWT_EXPIRY_HOURS`, `CORS_ORIGINS` | — | [ ] |

**Acceptance**: `uv run uvicorn app.main:app` starts. `GET /health` returns `{"status": "ok"}`. Settings load from env.

**Dependency: Database** — PostgreSQL running with `globetrotter` database created.

---

### Phase 2 — Authentication (~2h)

**Goal**: User registration, login, JWT issuance, and `get_current_user` dependency.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 2.1 | Implement password hashing + JWT utilities | `app/core/security.py` — `hash_password()`, `verify_password()`, `create_access_token()`, `decode_access_token()` | 1.2 | [ ] |
| 2.2 | Create auth + user Pydantic schemas | `app/schemas/auth.py` — `RegisterRequest`, `LoginRequest`, `AuthResponse`; `app/schemas/user.py` — `UserBriefResponse`, `UserProfileResponse`, `UserUpdateRequest` | — | [ ] |
| 2.3 | Create error schema | `app/schemas/error.py` — `ErrorResponse` | — | [ ] |
| 2.4 | Implement UserRepository | `app/repositories/user_repository.py` — `create()`, `get_by_id()`, `get_by_email()`, `update()`, `delete()` | 1.5, **DB: `users` table** | [ ] |
| 2.5 | Implement AuthService | `app/services/auth_service.py` — `register()`, `login()` | 2.1, 2.4 | [ ] |
| 2.6 | Create auth dependency | `app/dependencies/auth.py` — `get_current_user()`, `get_admin_user()` | 2.1, 2.4 | [ ] |
| 2.7 | Create auth routes | `app/api/routes/auth.py` — `POST /api/auth/register`, `POST /api/auth/login` | 2.2, 2.5, 2.6 | [ ] |
| 2.8 | Register auth router in main.py | `app/main.py` | 2.7 | [ ] |
| 2.9 | Write auth tests | `tests/test_auth.py` — register success, duplicate email 409, login success, login invalid 401, protected endpoint without token 401 | 2.7 | [ ] |

**Acceptance**: Register returns 201 + token. Login returns 200 + token. Protected endpoints reject missing/invalid tokens.

**Dependency: Database** — `users` table with columns: `id` (UUID PK), `first_name`, `last_name`, `email` (UNIQUE), `password_hash`, `phone_number`, `city`, `country`, `photo_url`, `additional_info`, `role`, `created_at`, `updated_at`.

---

### Phase 3 — Trip CRUD (~2h)

**Goal**: Create, list, view, update, delete trips with ownership enforcement.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 3.1 | Create trip Pydantic schemas | `app/schemas/trip.py` — `TripCreateRequest`, `TripUpdateRequest`, `TripBriefResponse`, `TripDetailResponse`, `TripListResponse` | — | [ ] |
| 3.2 | Implement TripRepository | `app/repositories/trip_repository.py` — `create()`, `get_by_id()`, `list_for_user()`, `update()`, `delete()`, `list_for_calendar()`, `get_by_share_token()` | 1.5, **DB: `trips` table** | [ ] |
| 3.3 | Implement TripService | `app/services/trip_service.py` — `create()`, `list_for_user()`, `get_detail()`, `update()`, `delete()` with ownership checks and status computation | 3.2 | [ ] |
| 3.4 | Create trip routes | `app/api/routes/trips.py` — `POST /api/trips`, `GET /api/trips`, `GET /api/trips/{trip_id}`, `PATCH /api/trips/{trip_id}`, `DELETE /api/trips/{trip_id}` | 3.1, 3.3, 2.6 | [ ] |
| 3.5 | Register trip router | `app/main.py` | 3.4 | [ ] |
| 3.6 | Write trip tests | `tests/test_trips.py` — create 201, list with status filter, get detail, get other user's trip 403, get nonexistent 404, update, delete | 3.4 | [ ] |

**Acceptance**: Full CRUD works. Users cannot access other users' trips. Status filtering (ongoing/upcoming/completed) works via date comparison.

**Dependency: Database** — `trips` table with columns: `id` (UUID PK), `user_id` (FK → users), `name`, `start_date`, `end_date`, `place`, `description`, `is_public`, `share_token`, `created_at`, `updated_at`.

---

### Phase 4 — Itinerary: Sections + Activities (~3h)

**Goal**: Build the full itinerary structure with sections, activities, day-wise view, and budget.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 4.1 | Create section + activity schemas | `app/schemas/section.py`, `app/schemas/activity.py` | — | [ ] |
| 4.2 | Create budget schema | `app/schemas/budget.py` — `BudgetBreakdown`, `SectionBudgetSummary`, `TripBudgetResponse` | — | [ ] |
| 4.3 | Implement SectionRepository | `app/repositories/section_repository.py` — `create()`, `list_for_trip()`, `get_by_id()`, `update()`, `delete()` | 1.5, **DB: `itinerary_sections` table** | [ ] |
| 4.4 | Implement ActivityRepository | `app/repositories/activity_repository.py` — `create()`, `list_for_section()`, `list_for_trip()`, `update()`, `delete()` | 1.5, **DB: `itinerary_activities` table** | [ ] |
| 4.5 | Implement SectionService | `app/services/section_service.py` — `create()`, `update()`, `delete()` with trip ownership validation and date range checks | 4.3, 3.3 | [ ] |
| 4.6 | Implement ActivityService | `app/services/activity_service.py` — `create()`, `update()`, `delete()` with full ownership chain validation | 4.4, 4.5 | [ ] |
| 4.7 | Create section routes | `app/api/routes/sections.py` — `POST /api/trips/{trip_id}/sections`, `GET .../sections`, `PATCH .../sections/{section_id}`, `DELETE ...` | 4.1, 4.5, 2.6 | [ ] |
| 4.8 | Create activity routes | `app/api/routes/activities.py` — `POST .../activities`, `PATCH .../activities/{activity_id}`, `DELETE ...` | 4.1, 4.6, 2.6 | [ ] |
| 4.9 | Add itinerary view endpoint to trip routes | `app/api/routes/trips.py` — `GET /api/trips/{trip_id}/itinerary` returning day-grouped activities | 4.4, 3.3 | [ ] |
| 4.10 | Add budget endpoint to trip routes | `app/api/routes/trips.py` — `GET /api/trips/{trip_id}/budget` with cost breakdown by activity type | 4.2, 4.3, 4.4 | [ ] |
| 4.11 | Register routers | `app/main.py` | 4.7, 4.8 | [ ] |
| 4.12 | Write tests | `tests/test_sections.py`, `tests/test_activities.py` — CRUD, ownership chain, date validation, itinerary view structure, budget calculation | 4.7, 4.8, 4.9, 4.10 | [ ] |

**Acceptance**: Sections nest inside trips. Activities nest inside sections. Itinerary view returns day-grouped data. Budget returns `{ transport, stay, activities, meals }` breakdown.

**Dependency: Database** — `itinerary_sections` table (`id`, `trip_id` FK, `title`, `description`, `date_range_start`, `date_range_end`, `budget`, `order`, `created_at`). `itinerary_activities` table (`id`, `section_id` FK, `name`, `type`, `day`, `expense`, `duration_minutes`, `notes`, `created_at`).

---

### Phase 5 — Discovery & Search (~1.5h)

**Goal**: City and activity catalog search with filtering, plus place suggestions.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 5.1 | Create city + discovery activity schemas | `app/schemas/city.py`, `app/schemas/discovery_activity.py` | — | [ ] |
| 5.2 | Implement CityRepository | `app/repositories/city_repository.py` — `search()`, `get_by_id()`, `get_popular()` | 1.5, **DB: `cities` table + seed data** | [ ] |
| 5.3 | Implement DiscoveryActivityRepository | `app/repositories/discovery_activity_repository.py` — `search()`, `get_by_id()`, `get_by_city()` | 1.5, **DB: `activities` table + seed data** | [ ] |
| 5.4 | Implement DiscoveryService | `app/services/discovery_service.py` — `search_cities()`, `get_city()`, `search_activities()`, `get_activity()`, `get_suggestions()` | 5.2, 5.3 | [ ] |
| 5.5 | Create city + discovery routes | `app/api/routes/cities.py` — `GET /api/cities`, `GET /api/cities/{city_id}`; `app/api/routes/discovery.py` — `GET /api/activities`, `GET /api/activities/{activity_id}`, `GET /api/suggestions/places` | 5.1, 5.4, 2.6 | [ ] |
| 5.6 | Register routers | `app/main.py` | 5.5 | [ ] |
| 5.7 | Write tests | `tests/test_cities.py` — search returns results, filter by country, pagination; suggestions return for a given place | 5.5 | [ ] |

**Acceptance**: `GET /api/cities?q=paris` returns matching cities. `GET /api/activities?type=sightseeing` returns filtered activities. Suggestions endpoint works.

**Dependency: Database** — `cities` and `activities` tables with **seed data** (50+ cities, 200+ activities). Without seed data, search returns empty results.

---

### Phase 6 — Profile, Calendar, Sharing, Community, Dashboard (~2h)

**Goal**: Complete the remaining feature endpoints.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 6.1 | Create remaining schemas | `app/schemas/calendar.py`, `app/schemas/community.py`, `app/schemas/sharing.py`, `app/schemas/dashboard.py` | — | [ ] |
| 6.2 | Create user profile routes | `app/api/routes/users.py` — `GET /api/users/me`, `PATCH /api/users/me`, `DELETE /api/users/me` | 2.2, 2.4, 2.6 | [ ] |
| 6.3 | Implement SavedCityRepository + routes | `app/repositories/saved_city_repository.py`; add to `app/api/routes/users.py` — `GET/POST/DELETE /api/users/me/saved-cities` | 1.5, **DB: `saved_cities` table** | [ ] |
| 6.4 | Add calendar endpoint | `app/api/routes/trips.py` — `GET /api/trips/calendar?month=X&year=Y` | 3.2 (TripRepository.list_for_calendar) | [ ] |
| 6.5 | Add sharing endpoints | `app/api/routes/sharing.py` — `POST /api/trips/{trip_id}/share`, `GET /api/trips/public/{share_token}`, `POST /api/trips/{trip_id}/copy` | 3.2, 3.3 | [ ] |
| 6.6 | Implement CommunityPostRepository | `app/repositories/community_post_repository.py` — `list()`, `create()` | 1.5, **DB: `community_posts` table** | [ ] |
| 6.7 | Implement CommunityService + routes | `app/services/community_service.py`; `app/api/routes/community.py` — `GET /api/community/posts`, `POST /api/community/posts` | 6.6, 2.6 | [ ] |
| 6.8 | Implement DashboardService + route | `app/services/dashboard_service.py`; `app/api/routes/dashboard.py` — `GET /api/dashboard` | 3.2, 5.2 | [ ] |
| 6.9 | Register all new routers | `app/main.py` | 6.2–6.8 | [ ] |
| 6.10 | Write tests | `tests/test_users.py`, `tests/test_community.py`, `tests/test_calendar.py`, `tests/test_dashboard.py` | 6.2–6.8 | [ ] |

**Acceptance**: User profile returns preplanned + previous trips. Calendar returns events for a month. Share generates a token. Public view works without auth. Community posts list and create work. Dashboard aggregates data.

**Dependency: Database** — `saved_cities` table (`user_id` FK, `city_id` FK, `created_at`). `community_posts` table (`id`, `user_id` FK, `trip_id` FK, `content`, `created_at`).

---

### Phase 7 — Integration & Polish (~1h)

**Goal**: Wire everything together, verify Docker, integrate with frontend.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 7.1 | Verify all routers are registered and non-conflicting | `app/main.py` | Phases 1–6 | [ ] |
| 7.2 | Update `compose.yaml` with database service + health checks | `compose.yaml` | — | [ ] |
| 7.3 | Test `docker compose up` (backend + database) | — | 7.2, **DB: init scripts** | [ ] |
| 7.4 | Configure CORS origin for frontend URL | `app/main.py`, `.env` | **Dependency: Frontend** — Rutvi confirms URL/port | [ ] |
| 7.5 | Review Swagger docs at `/docs` | — | All routes | [ ] |
| 7.6 | Run full test suite | `tests/` | All tests | [ ] |
| 7.7 | First end-to-end test with frontend | — | **Dependency: Frontend** — Rutvi's branch ready | [ ] |

**Acceptance**: `docker compose up` starts backend + database. All Swagger endpoints are documented. Frontend can make requests without CORS errors.

---

### Phase 8 — Demo Hardening (~1h)

**Goal**: Ensure the demo path is rock-solid. Optional features if time permits.

| # | Task | File(s) | Depends On | Done |
|---|------|---------|-----------|------|
| 8.1 | Run full demo script manually (see roadmap) | — | Phase 7 | [ ] |
| 8.2 | Fix any edge cases or 500 errors found | Various | 8.1 | [ ] |
| 8.3 | (Optional) Admin analytics endpoint | `app/api/routes/admin.py`, `app/services/admin_service.py` | 2.6 (get_admin_user) | [ ] |
| 8.4 | Final documentation update | `docs/*`, `README.md` | All | [ ] |

**Acceptance**: The full demo flow (register → login → create trip → add sections → add activities → view itinerary → view budget → search cities → calendar view) completes without errors.

---

## Testing

### Test Execution

```bash
# Run all tests
uv run pytest

# Run with verbose output
uv run pytest -v

# Run specific test file
uv run pytest tests/test_auth.py

# Run specific test
uv run pytest tests/test_auth.py::test_register_success
```

### Test Fixtures (`tests/conftest.py`)

```python
# Test client fixture
@pytest.fixture
def client():
    return TestClient(app)

# Authenticated headers fixture
@pytest.fixture
def auth_headers(client):
    client.post("/api/auth/register", json={...test user data...})
    response = client.post("/api/auth/login", json={...})
    token = response.json()["token"]
    return {"Authorization": f"Bearer {token}"}
```

### Test Priority

| Priority | Area | Count (est.) |
|----------|------|-------------|
| 🔴 Critical | Auth (register, login, token validation) | 5 |
| 🔴 Critical | Trip CRUD + ownership | 6 |
| 🔴 Critical | Itinerary view + budget | 4 |
| 🟡 Important | Sections + Activities CRUD | 6 |
| 🟡 Important | City/Activity search | 3 |
| 🟢 Nice to Have | Calendar, community, sharing | 5 |

---

## Completion Criteria

- [x] Project structure created
- [ ] Core functionality implemented (Phases 1–6)
- [ ] All critical tests passing
- [ ] Docker validation passing (`docker compose up` starts successfully)
- [ ] Swagger documentation complete at `/docs`
- [ ] Integration with frontend verified
- [ ] Demo flow completes end-to-end without errors
- [ ] Documentation updated (`roadmap.md`, `adr-backend.md`, `logs-backend.md`)
