-- 001_initial_schema.sql
-- Creates the core GlobeTrotter relational tables.

BEGIN;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50),
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    city VARCHAR(100),
    country VARCHAR(100),
    additional_info TEXT,
    profile_photo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL,
    region VARCHAR(100),
    description TEXT,
    cost_index DECIMAL(5,2),
    popularity_score DECIMAL(5,2),
    image_url TEXT
);

CREATE TABLE trips (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    cover_photo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_trips_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_trip_dates
        CHECK (end_date >= start_date)
);

CREATE TABLE trip_stops (
    id SERIAL PRIMARY KEY,
    trip_id INT NOT NULL,
    city_id INT NOT NULL,
    stop_order INT NOT NULL,
    arrival_date DATE NOT NULL,
    departure_date DATE NOT NULL,
    CONSTRAINT fk_trip_stops_trip
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT fk_trip_stops_city
        FOREIGN KEY (city_id) REFERENCES cities(id),
    CONSTRAINT chk_stop_dates
        CHECK (departure_date >= arrival_date),
    CONSTRAINT uq_trip_stop_order
        UNIQUE (trip_id, stop_order)
);

CREATE TABLE activities (
    id SERIAL PRIMARY KEY,
    city_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    activity_type VARCHAR(50),
    cost DECIMAL(10,2) DEFAULT 0,
    duration_minutes INT,
    image_url TEXT,
    CONSTRAINT fk_activities_city
        FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    CONSTRAINT chk_activity_cost
        CHECK (cost >= 0)
);

CREATE TABLE trip_activities (
    id SERIAL PRIMARY KEY,
    trip_stop_id INT NOT NULL,
    activity_id INT NOT NULL,
    activity_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    activity_order INT NOT NULL,
    CONSTRAINT fk_trip_activities_stop
        FOREIGN KEY (trip_stop_id) REFERENCES trip_stops(id) ON DELETE CASCADE,
    CONSTRAINT fk_trip_activities_activity
        FOREIGN KEY (activity_id) REFERENCES activities(id),
    CONSTRAINT chk_activity_time
        CHECK (
            end_time IS NULL OR start_time IS NULL OR end_time > start_time
        ),
    CONSTRAINT uq_activity_order
        UNIQUE (trip_stop_id, activity_date, activity_order)
);

CREATE TABLE expense_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE expenses (
    id SERIAL PRIMARY KEY,
    trip_id INT NOT NULL,
    category_id INT NOT NULL,
    description VARCHAR(200) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    expense_date DATE NOT NULL,
    CONSTRAINT fk_expenses_trip
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT fk_expenses_category
        FOREIGN KEY (category_id) REFERENCES expense_categories(id),
    CONSTRAINT chk_expense_amount
        CHECK (amount >= 0)
);

CREATE TABLE trip_budgets (
    id SERIAL PRIMARY KEY,
    trip_id INT UNIQUE NOT NULL,
    total_budget DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_trip_budgets_trip
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT chk_budget_amount
        CHECK (total_budget >= 0)
);

CREATE TABLE trip_shares (
    id SERIAL PRIMARY KEY,
    trip_id INT NOT NULL,
    share_token VARCHAR(100) UNIQUE NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_trip_shares_trip
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

COMMIT;
