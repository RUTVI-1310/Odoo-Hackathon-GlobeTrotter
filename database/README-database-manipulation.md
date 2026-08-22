# GlobeTrotter Database Manipulation

## Structure

```text
database/
├── schema/
├── migrations/
├── docs/
│   ├── adr-database-manipulation.md
│   ├── logs-database-manipulation.md
│   ├── implementation-plan-database-manipulation.md
│   ├── roadmap-database-manipulation.md
│   └── database-manipulation.md
└── README-database-manipulation.md
```

## Overview

This segment of the database branch is dedicated to **Data Manipulation and Analysis**. While the schema defines the structure, the manipulation strategy defines how the application interacts with that data.

We use raw, parameterized SQL queries executed via the FastAPI repository layer to manage GlobeTrotter's multi-city itineraries, budget tracking, and analytics.

## Core Query Domains

1.  **CRUD Operations**: Building trips, scheduling stops, logging expenses.
2.  **Filtering & Search**: Discovering Indian cities and activities by cost, region, and duration.
3.  **Joins & Composite Views**: Combining relational data into single JSON responses for the frontend (e.g., full daily itinerary).
4.  **Aggregation & Budget**: Leveraging `SUM`, `AVG`, `COALESCE`, and `GROUP BY` to track real-time trip spend vs. planned budgets.

## Ownership Boundary

-   **Tanish** owns the data manipulation SQL, analytical queries, and query documentation.
-   The SQL interacts exclusively with the canonical schema provided by Heer.
-   No ORM (Object-Relational Mapping) framework is used; raw SQL provides transparency and performance.

## Security & Best Practices

-   **SQL Injection Prevention**: ALWAYS use parameterized queries (e.g., `$1`, `$2`) via the backend database driver. Never use string interpolation.
-   **Transactions**: Wrap multi-table inserts (e.g., new trip + initial stop + budget) in `BEGIN` and `COMMIT` blocks.
-   **Graceful Errors**: Catch database constraint violations in the backend and return clean HTTP 400/409 errors to the frontend.

For the complete query guide and examples, see [`docs/database-manipulation.md`](docs/database-manipulation.md).
