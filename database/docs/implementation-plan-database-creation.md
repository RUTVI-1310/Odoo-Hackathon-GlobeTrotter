# Database Implementation Plan — GlobeTrotter

## Goal

Build the PostgreSQL database for GlobeTrotter with clear table definitions, foreign-key relationships, migrations, constraints, indexes and demo data.

## Scope

### Required
- PostgreSQL schema
- Core table definitions
- Primary keys and foreign keys
- Multi-city trip relationships
- Activity-to-itinerary relationship
- Expense and category relationship
- Trip budget
- Trip sharing
- SQL migrations
- Seed/reference data
- Indexes
- Database documentation

### Recommended
- Database tests for foreign keys and constraints
- Query documentation for common backend repository operations
- ER relationship documentation

### Optional
- Admin analytics views if the team later needs optimized reporting

### Unnecessary for MVP
- Separate dashboard table
- Separate calendar table
- Separate trip-list table
- ORM models duplicating the schema
- Community post/comment persistence unless the team explicitly adds it to scope

## Implementation order

### Step 1 — Initial schema
Create `migrations/001_initial_schema.sql`.

Create:
- users
- cities
- trips
- trip_stops
- activities
- trip_activities
- expense_categories
- expenses
- trip_budgets
- trip_shares

Acceptance:
- All tables create successfully.
- All foreign keys resolve.
- No orphan table remains.

### Step 2 — Constraints
Apply:
- unique usernames/emails
- unique trip stop order
- valid trip dates
- valid stop dates
- non-negative costs
- non-negative expenses
- non-negative budgets
- unique budget per trip
- unique share token

### Step 3 — Indexes
Create `migrations/002_indexes.sql`.

Prioritize:
- trips by user
- stops by trip
- stops by city
- activities by city
- trip activities by stop/activity
- expenses by trip/category
- shares by trip

### Step 4 — Reference data
Create `migrations/003_seed_reference_data.sql` or use `seed/`.

Insert expense categories and a small city catalogue for development/demo.

### Step 5 — Verification
Test:
1. Create a user.
2. Create a trip for that user.
3. Add multiple city stops.
4. Add activities for a city.
5. Select activities for a trip stop.
6. Add expenses.
7. Create a budget.
8. Create a share token.
9. Verify invalid foreign keys fail.
10. Verify invalid dates/negative amounts fail.

## Backend contract boundary

The backend repository layer owns application queries.

Example logical queries:
- get trips for a user
- get one trip with ordered stops
- get activities for a city
- get selected activities for a stop
- get trip expenses grouped by category
- get trip budget and total spent
- get public trip by share token

The frontend must not connect directly to PostgreSQL.

## Acceptance criteria

- PostgreSQL starts successfully in Docker.
- Migration scripts run in order.
- Schema matches `schema/schema.sql`.
- Foreign-key relationships are enforced.
- Seed data loads without duplicate errors.
- Core itinerary and budget queries can be executed by FastAPI.
- Database errors do not require exposing raw SQL errors to the frontend.
