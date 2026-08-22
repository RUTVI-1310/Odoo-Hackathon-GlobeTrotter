# Database Manipulation Implementation Plan — GlobeTrotter

## Goal

Define and document the precise SQL queries required to manipulate and extract data from the GlobeTrotter PostgreSQL database, enabling the FastAPI backend to serve the React frontend effectively.

## Scope

### Required
- Standard `INSERT`, `UPDATE`, `DELETE`, `SELECT` for core entities.
- Dynamic filtering queries for discovery (cities, activities).
- Multi-table `JOIN` queries for composite frontend views.
- Aggregate functions for budget and cost analysis (`SUM`, `AVG`, `ROUND`).
- `GROUP BY` logic for categorical breakdowns.
- Safe parameterized query patterns.

### Recommended
- Organization of queries by domain (e.g., `trips.sql`, `budget.sql`).

### Optional
- Analytics queries for administrative dashboards (e.g., most popular cities).

### Unnecessary for MVP
- Stored procedures and triggers.
- Object-Relational Mapping (ORM) models.
- Materialized views for caching.
- Advanced PostGIS queries.

## Implementation order

### Step 1 — Base Operations (CRUD)
Document queries to create trips, add stops, schedule activities, and log expenses.
Verify alignment with `schema.sql`.

### Step 2 — Filtering & Discovery
Document search queries for the Indian city catalog and activity catalog. Ensure queries handle optional filters gracefully using `COALESCE` or `IS NULL`.

### Step 3 — Aggregation & Budget
Document queries calculating the remaining budget, category breakdowns, and average daily cost. Utilize standard math operators and `CASE` statements.

### Step 4 — Assembly & Joins
Document the queries that join `trips`, `trip_stops`, `cities`, and `trip_activities` to return a chronological daily itinerary.

### Step 5 — Documentation
Consolidate all queries into a comprehensive guide (`database-manipulation.md`) to serve as the contract for backend integration.

## Backend contract boundary

- The backend repository layer owns application queries.
- SQL queries are executed using a database driver (e.g., `asyncpg` or `psycopg`).
- React relies purely on the JSON returned by the FastAPI endpoints.

## Acceptance criteria

- All queries correctly map to the canonical schema.
- Budget queries successfully handle edge cases (e.g., zero expenses, zero budget).
- Parameterized SQL prevents SQL injection.
- The `database-manipulation.md` guide is complete and developer-friendly.
