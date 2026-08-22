# Database Roadmap — GlobeTrotter

## Milestone 1 — Schema foundation
Status: Ready

Deliver:
- Core table definitions
- Primary keys
- Foreign keys
- Data types
- Basic constraints

Completion:
- `schema/schema.sql` reviewed by Heer + Tanish.

## Milestone 2 — Migration system
Status: Ready

Deliver:
- `001_initial_schema.sql`
- `002_indexes.sql`
- `003_seed_reference_data.sql`

Completion:
- Fresh PostgreSQL database can be built from migrations.

## Milestone 3 — Relational integrity
Status: Planned

Deliver:
- Foreign-key tests
- Date checks
- Amount checks
- Unique constraints
- Delete behavior verification

Completion:
- Invalid relationships and invalid values are rejected.

## Milestone 4 — Itinerary data
Status: Planned

Deliver:
- Trip creation
- Multi-city stops
- Activity catalogue
- Selected trip activities
- Ordering and dates

Completion:
- A complete multi-city itinerary can be stored and retrieved.

## Milestone 5 — Budget data
Status: Planned

Deliver:
- Expense categories
- Trip expenses
- Trip budget
- Cost aggregation queries

Completion:
- Total spent, remaining budget and category breakdown can be calculated.

## Milestone 6 — Sharing
Status: Planned

Deliver:
- Share token relation
- Public trip lookup

Completion:
- A trip can be shared through a unique token without exposing internal IDs.

## Milestone 7 — Integration
Status: Planned

Deliver:
- FastAPI repository integration
- Query verification
- Docker Compose database integration

Completion:
- React -> FastAPI -> PostgreSQL works end-to-end.

## Priority

1. Schema
2. Migrations
3. Foreign keys/constraints
4. Itinerary queries
5. Budget queries
6. Sharing
7. Integration
8. Optional analytics optimization
