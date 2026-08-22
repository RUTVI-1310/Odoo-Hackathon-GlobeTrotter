BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(1);

SELECT ok(
    current_database() IS NOT NULL,
    'Database connection is working'
);

SELECT * FROM finish();

ROLLBACK;
