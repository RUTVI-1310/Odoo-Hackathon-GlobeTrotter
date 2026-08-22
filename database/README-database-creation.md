# GlobeTrotter Database Branch

## Structure

```text
database/
├── schema/
│   └── schema.sql
├── migrations/
│   ├── 001_initial_schema.sql
│   ├── 002_indexes.sql
│   └── 003_seed_reference_data.sql
├── seed/
├── docs/
│   ├── adr/
│   │   └── adr-databse-creation.md
│   ├── logs/
│   │   └── logs-database-creation.md
│   ├── implementation-plan-database-creation.md
│   └── roadmap-database-creation.md
└── README.md
```

## Core tables

`users`, `cities`, `trips`, `trip_stops`, `activities`, `trip_activities`, `expense_categories`, `expenses`, `trip_budgets`, `trip_shares`.

## Relationship rule

Every core table participates in at least one meaningful relationship. Foreign keys are explicitly defined in SQL.

## Migration order

```text
001_initial_schema.sql
        ↓
002_indexes.sql
        ↓
003_seed_reference_data.sql
```

## Ownership boundary

This branch owns PostgreSQL schema and SQL. FastAPI should access PostgreSQL through its repository layer using parameterized SQL. React must not connect directly to PostgreSQL.

## Security

- Store only password hashes, never plaintext passwords.
- Use parameterized SQL.
- Do not expose PostgreSQL errors or credentials to the frontend.
- Keep database credentials in environment variables.
