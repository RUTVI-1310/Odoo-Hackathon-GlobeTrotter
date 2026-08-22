-- trips.sql
-- Core CRUD and lifecycle queries for GlobeTrotter Trips

-- Name: create_trip
-- Parameters: $1: user_id, $2: name, $3: description, $4: start_date, $5: end_date, $6: cover_photo
INSERT INTO trips (user_id, name, description, start_date, end_date, cover_photo)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, name, start_date, end_date, created_at;

-- Name: get_user_trips
-- Parameters: $1: user_id
SELECT 
    id,
    name,
    description,
    start_date,
    end_date,
    cover_photo,
    created_at
FROM trips
WHERE user_id = $1
ORDER BY start_date DESC;

-- Name: update_trip
-- Parameters: $1: trip_id, $2: user_id, $3: name, $4: description, $5: start_date, $6: end_date, $7: cover_photo
UPDATE trips
SET 
    name = $3,
    description = $4,
    start_date = $5,
    end_date = $6,
    cover_photo = COALESCE($7, cover_photo)
WHERE id = $1 AND user_id = $2
RETURNING id, name, start_date, end_date;

-- Name: get_recent_upcoming_trips
-- Parameters: $1: user_id, $2: current_date
SELECT 
    id,
    name,
    start_date,
    end_date,
    cover_photo
FROM trips
WHERE user_id = $1
  AND end_date >= $2
ORDER BY start_date ASC
LIMIT 5;

-- Name: get_user_trips_with_lifecycle
-- Parameters: $1: user_id
SELECT 
    id AS trip_id,
    name,
    start_date,
    end_date,
    (end_date - start_date + 1) AS duration_days,
    CASE 
        WHEN CURRENT_DATE < start_date THEN 'UPCOMING'
        WHEN CURRENT_DATE BETWEEN start_date AND end_date THEN 'ACTIVE'
        ELSE 'COMPLETED'
    END AS trip_status,
    CASE 
        WHEN start_date > CURRENT_DATE THEN (start_date - CURRENT_DATE)
        ELSE 0
    END AS days_until_trip
FROM trips
WHERE user_id = $1
ORDER BY start_date ASC;
