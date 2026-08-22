# Database

Database component of the Odoo Hackathon.

## Stack

- PostgreSQL
- SQL
- Flyway
- pgTAP
- Docker

## Development

Start PostgreSQL:

    docker compose up -d

## Flyway

    docker compose -f compose.yaml -f flyway.compose.yaml run --rm flyway migrate

## Structure

- migrations/ -> schema migrations
- functions/  -> PostgreSQL functions
- tests/      -> pgTAP tests
- seeds/      -> development seed data
- flyway/     -> Flyway configuration

## Development Rule

Database development must be independently testable.

SQL functions, tables, relationships, constraints and queries should be validated independently.

Do not depend on backend or frontend integration during independent development.
