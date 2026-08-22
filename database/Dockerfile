FROM postgres:17

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        postgresql-17-pgtap \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /database

COPY . .

# PostgreSQL executes these files once on first initialization. Keep the
# migration order explicit so a fresh demo database is self-contained.
COPY migrations/001_initial_schema.sql /docker-entrypoint-initdb.d/001_initial_schema.sql
COPY migrations/002_indexes.sql /docker-entrypoint-initdb.d/002_indexes.sql
COPY migrations/003_seed_reference_data.sql /docker-entrypoint-initdb.d/003_seed_reference_data.sql
COPY migrations/004_backend_trip_compatibility.sql /docker-entrypoint-initdb.d/004_backend_trip_compatibility.sql
COPY migrations/005_backend_feature_tables.sql /docker-entrypoint-initdb.d/005_backend_feature_tables.sql
COPY migrations/006_destination_catalog_images.sql /docker-entrypoint-initdb.d/006_destination_catalog_images.sql

EXPOSE 5432
