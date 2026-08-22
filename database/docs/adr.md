# Architecture Decision Records

## ADR-001: Component Independence

### Status

Accepted

### Context

The hackathon is divided into independent frontend, backend and database components.

### Decision

The database component will remain independently executable and testable during development.

### Consequences

- Component development remains independent.
- Mock data can be used.
- Integration is deferred until the integration phase.
