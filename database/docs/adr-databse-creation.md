# ADR-001: GlobeTrotter Relational Database Structure

## Status
Accepted

## Context

The GlobeTrotter problem statement requires a relational database for user-specific itineraries, stops, activities and estimated expenses. It also requires multi-city planning, budgets, calendar/timeline views and shareable trip plans. The uploaded mock screens show login/registration, dashboard, trip creation, trip listing, itinerary building/viewing, city/activity search, budget, calendar, public sharing, profile and an optional admin dashboard. fileciteturn2file0turn2file1

The database branch must own PostgreSQL schema, migrations, constraints, indexes, seed data and database documentation.

## Decision

Use PostgreSQL with raw SQL and the following core tables:

- `users`
- `cities`
- `trips`
- `trip_stops`
- `activities`
- `trip_activities`
- `expense_categories`
- `expenses`
- `trip_budgets`
- `trip_shares`

Use foreign keys to make the relationships explicit.

Use `trip_activities` as the association table between an itinerary stop and a selected activity.

Use `trip_budgets` as a one-to-one budget record per trip.

Use `trip_shares` for public/shareable itinerary access.

## Alternatives

### One large trips table
Rejected. It would duplicate city, activity and expense data and make multi-city itineraries difficult to model.

### PostgreSQL ORM models in FastAPI
Rejected for the database branch. The project architecture specifies raw SQL and keeps PostgreSQL schema ownership in the database branch.

### Separate tables for dashboard, calendar and trip list
Rejected. These screens are views of existing trip data, not independent entities.

### Community posts/comments tables
Not included in this database scope. They were intentionally excluded from the current hackathon database MVP.

## Consequences

Positive:
- Relationships are visible through foreign keys.
- Multi-city trips are supported.
- Activities can be reused across trips.
- Costs can be grouped by category.
- Calendar and dashboard data can be derived from trip dates/stops/activities.
- Public sharing has a dedicated relation to trips.

Trade-offs:
- Itinerary queries require joins.
- `trip_activities` is necessary to represent selected activities correctly.
- Some dashboard/admin metrics are computed rather than stored.

## Rationale

This structure is small enough for the hackathon while covering the database-backed requirements stated in the problem statement.
