# ADR-002: GlobeTrotter Database Data Manipulation Strategy

## Status
Accepted

## Context

The GlobeTrotter backend (FastAPI) needs to interact with the PostgreSQL database to support a dynamic travel planning interface. This includes inserting multi-city itineraries, aggregating expense reports, and retrieving joined data (e.g., trips + cities + activities) for the frontend React application. The team needs a standard approach for data access and manipulation.

## Decision

Use raw parameterized SQL queries executed via the FastAPI repository layer.

- Use standard `INSERT`, `UPDATE`, `DELETE`, and `SELECT` for core CRUD operations.
- Leverage native PostgreSQL aggregations (`SUM`, `AVG`, `COUNT`, `COALESCE`) and `GROUP BY` for budget and analytics.
- Enforce standard `JOIN` operations to assemble composite responses for the API.
- Do NOT use a heavyweight ORM (Object-Relational Mapper) that obscures the schema.

## Alternatives

### Full ORM (e.g., SQLAlchemy / Prisma)
Rejected. Given the hackathon timeline and the schema ownership boundary (Heer owns schema, Tanish owns queries), raw SQL provides maximum transparency and immediate translation from database design to application logic without an abstraction overhead.

### Stored Procedures / Custom PostgreSQL Functions
Rejected for MVP. Keeps business logic cleanly in the FastAPI layer and simple SQL expressions, ensuring the application is easier to debug and version control during rapid iteration.

### GraphQL
Rejected. REST API over FastAPI with custom-crafted SQL is sufficient and simpler to implement for the given mock screens.

## Consequences

Positive:
- Maximum query performance and fine-grained control over execution.
- Clear separation of concerns (Schema vs Data Access).
- Developers learn and leverage native PostgreSQL features like `COALESCE` and robust date math.

Trade-offs:
- SQL strings must be managed in the codebase (recommended in a `queries/` directory).
- Missing compile-time checks for SQL (mitigated by backend integration tests).

## Rationale

For a hackathon focused on building a solid relational foundation, raw parameterized SQL ensures safety (prevents SQL injection), leverages PostgreSQL's native strengths, and avoids the learning curve and debugging time often associated with complex ORMs.
