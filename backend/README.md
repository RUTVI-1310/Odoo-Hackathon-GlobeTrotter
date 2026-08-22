# GlobeTrotter Backend

Welcome to the backend repository for the **GlobeTrotter** Odoo Hackathon project! This repository powers the GlobeTrotter travel application, providing RESTful APIs for user authentication, itinerary building, budget tracking, and community features.

## Tech Stack

*   **Framework:** FastAPI (Python 3.12+)
*   **Database:** PostgreSQL (Managed in a separate branch/container)
*   **Driver:** `psycopg` (psycopg3) with connection pooling (`psycopg-pool`)
*   **Authentication:** JWT (JSON Web Tokens)
*   **Package Manager:** `uv` (Fast Python package installer and resolver)

## Project Structure

Our architecture follows a clean, layered approach:

```text
backend/
├── app/
│   ├── api/
│   │   └── routes/      # FastAPI endpoints (Controllers)
│   ├── core/            # Config, security, and global utilities
│   ├── dependencies/    # FastAPI dependency injections (Auth, DB)
│   ├── repositories/    # Database access logic (Raw parameterized SQL)
│   ├── schemas/         # Pydantic models (Data validation)
│   └── services/        # Business logic & Aggregation
├── docs/                # Project documentation and ADRs
├── tests/               # pytest test suite
├── compose.yaml         # Docker orchestration
└── pyproject.toml       # Dependencies managed by uv
```

## Getting Started

### Prerequisites

*   Python 3.12 or higher
*   `uv` (install via `pip install uv` or official script)
*   Docker & Docker Compose (if running the database locally)

### Setup Instructions

1.  **Clone the repository and enter the backend directory:**
    ```bash
    git clone <repository_url>
    cd odoo-hackathon/backend
    ```

2.  **Install dependencies using `uv`:**
    ```bash
    uv sync
    ```

3.  **Environment Variables:**
    Copy `.env.example` to `.env` and configure your credentials.
    ```bash
    cp .env.example .env
    ```

4.  **Database Setup:**
    The database provisioning is managed externally. Ensure your PostgreSQL instance is running and your `DATABASE_URL` in `.env` points to the correct `globetrotter` database.

5.  **Run the Server:**
    Start the FastAPI application with live reloading:
    ```bash
    uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    ```
    
    The API will be available at `http://localhost:8000`.

## API Documentation

FastAPI automatically generates interactive OpenAPI documentation. Once the server is running, you can access it at:

*   **Swagger UI:** `http://localhost:8000/docs`
*   **ReDoc:** `http://localhost:8000/redoc`

## Testing

This project uses `pytest` and `pytest-mock` to test the application logic without requiring a live database connection.

To run the test suite:

```bash
uv run pytest
```

## Contributing

*   Ensure code conforms to PEP 8 standards.
*   All endpoints should include corresponding Pydantic schemas for request/response validation.
*   Database calls must use parameterized queries to prevent SQL injection. No ORMs are used.
