# Database Manipulation Roadmap — GlobeTrotter

## Milestone 1 — CRUD Foundations
Status: Ready

Deliver:
- Trip creation and modification queries
- Activity scheduling inserts
- Expense logging
- Safe deletion procedures (leveraging foreign keys)

Completion:
- Base queries are documented and align with `schema.sql`.

## Milestone 2 — Search and Filtering
Status: Planned

Deliver:
- City autocomplete search queries
- Activity filtering by cost and duration
- Date range filtering for expenses

Completion:
- Queries can dynamically handle optional parameters (NULL checks).

## Milestone 3 — Composite View Queries (JOINs)
Status: Planned

Deliver:
- Complete Trip Summary query
- Daily Itinerary chronological query
- Shared Trip read-only query

Completion:
- One SQL query can fulfill the data requirements of the major React screens.

## Milestone 4 — Budget & Aggregation
Status: Planned

Deliver:
- Total trip cost and remaining budget calculations
- Expense categorization and percentage breakdowns
- Daily spend averages

Completion:
- Budget status (`ON_TRACK`, `OVER_BUDGET`) is dynamically computed in SQL.

## Milestone 5 — Analytics (Optional)
Status: Planned

Deliver:
- Popular cities metric
- Platform-wide spend statistics

Completion:
- Optional dashboard widgets have supporting SQL.

## Priority

1. Core CRUD (Trips, Stops, Activities)
2. Budget Aggregation
3. Itinerary JOINs
4. City/Activity Filtering
5. Analytics
