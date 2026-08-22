# Database Development Log — GlobeTrotter

## 2026-08-22 — Initial database structure

### Event
Reviewed the GlobeTrotter problem statement and uploaded mock screens.

### Observations
The problem requires relational storage for:
- users
- multi-city itineraries
- stops and dates
- activities
- estimated expenses
- budgets
- calendar/timeline data
- public/shared itinerary data

### Decision
Use ten core PostgreSQL tables:
`users`, `cities`, `trips`, `trip_stops`, `activities`, `trip_activities`, `expense_categories`, `expenses`, `trip_budgets`, `trip_shares`.

### Scope clarification
No separate database table is required for:
- dashboard
- trip listing
- profile page
- calendar

These screens can query existing entities.

Community post/comment persistence is excluded from the current database MVP.

### Ownership
Database schema, migrations, constraints, indexes and seed data remain under Heer/Tanish database ownership.

### Next action
Run the migration scripts against a clean PostgreSQL database and verify the relationships and constraints before backend integration.
