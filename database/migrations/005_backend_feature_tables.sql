CREATE TABLE IF NOT EXISTS itinerary_sections (
    id SERIAL PRIMARY KEY,
    trip_id INT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    date_range_start DATE NOT NULL,
    date_range_end DATE NOT NULL,
    budget DECIMAL(10,2),
    "order" INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (date_range_end >= date_range_start)
);

CREATE TABLE IF NOT EXISTS itinerary_activities (
    id SERIAL PRIMARY KEY,
    section_id INT NOT NULL REFERENCES itinerary_sections(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    day INT NOT NULL DEFAULT 1,
    expense DECIMAL(10,2) NOT NULL DEFAULT 0,
    duration_minutes INT,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (expense >= 0),
    CHECK (day > 0)
);

CREATE TABLE IF NOT EXISTS saved_cities (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city_id INT NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, city_id)
);

CREATE TABLE IF NOT EXISTS discovery_activities (
    id SERIAL PRIMARY KEY,
    city_id INT NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'activity',
    description TEXT,
    estimated_expense DECIMAL(10,2) NOT NULL DEFAULT 0,
    duration_minutes INT,
    image_url TEXT,
    rating DECIMAL(3,2)
);

CREATE TABLE IF NOT EXISTS community_posts (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    trip_id INT REFERENCES trips(id) ON DELETE SET NULL,
    image_url TEXT,
    likes_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(30) NOT NULL DEFAULT 'traveler';
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(120);
UPDATE users SET full_name = concat_ws(' ', first_name, last_name) WHERE full_name IS NULL;

INSERT INTO discovery_activities (city_id, name, type, description, estimated_expense, duration_minutes, rating)
SELECT c.id, 'City highlights tour', 'activity', 'A curated introduction to the city.', 1500, 180, 4.5
FROM cities c
WHERE NOT EXISTS (SELECT 1 FROM discovery_activities a WHERE a.city_id = c.id);
