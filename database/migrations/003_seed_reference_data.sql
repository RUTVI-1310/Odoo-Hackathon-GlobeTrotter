-- 003_seed_reference_data.sql
-- Small deterministic reference dataset for local development/demo.

BEGIN;

INSERT INTO expense_categories (name) VALUES
    ('Transport'),
    ('Stay'),
    ('Activities'),
    ('Meals'),
    ('Other')
ON CONFLICT (name) DO NOTHING;

INSERT INTO cities
    (name, country, region, description, cost_index, popularity_score)
VALUES
    ('Paris', 'France', 'Europe', 'City of art, food and landmarks', 80.00, 95.00),
    ('London', 'United Kingdom', 'Europe', 'Historic and modern city', 90.00, 92.00),
    ('Amsterdam', 'Netherlands', 'Europe', 'Canals, museums and cycling', 85.00, 88.00),
    ('Dubai', 'United Arab Emirates', 'Middle East', 'Modern city and desert experiences', 95.00, 90.00),
    ('Goa', 'India', 'Asia', 'Beaches and leisure activities', 45.00, 91.00)
ON CONFLICT DO NOTHING;

COMMIT;
