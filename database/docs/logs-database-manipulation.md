# Database Manipulation Development Log — GlobeTrotter

## 2026-08-22 — Manipulation Strategy Defined

### Event
Reviewed the GlobeTrotter schema defined by Heer and established the data manipulation standard.

### Observations
The frontend requires:
- Complex nested data (e.g., trip containing stops, containing activities).
- Computed metrics (e.g., remaining budget, usage percentage).
- Robust search functionality (e.g., finding cities by cost/region).

### Decision
Standardized the query approach for the backend repository layer:
- **CRUD**: Direct parameterized statements returning updated rows.
- **Filtering**: Use `ILIKE`, `IN`, `BETWEEN` combined with `LIMIT`/`OFFSET` for searches.
- **Reporting**: Rely heavily on `COALESCE`, `SUM`, and `CASE` statements to perform budget health checks natively in SQL.

### Scope clarification
The manipulation layer will not introduce complex database concepts like:
- Materialized Views
- PostGIS/Geospatial queries
- Machine Learning extensions
- Complex window functions

Standard relational techniques are fully capable of serving the MVP requirements.

### Ownership
Tanish owns the data manipulation SQL, analytics, and ensuring the queries match the canonical schema provided by Heer.

### Next action
Organize the defined queries into logical domains (trips, users, itinerary, budget) for implementation in the FastAPI backend.
