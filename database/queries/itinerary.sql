-- itinerary.sql
-- Queries managing multi-city stops, scheduled activities, and composite trip views

-- Name: add_trip_stop
-- Parameters: $1: trip_id, $2: city_id, $3: stop_order, $4: arrival_date, $5: departure_date
INSERT INTO trip_stops (trip_id, city_id, stop_order, arrival_date, departure_date)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, trip_id, city_id, stop_order, arrival_date, departure_date;

-- Name: schedule_activity
-- Parameters: $1: trip_stop_id, $2: activity_id, $3: activity_date, $4: start_time, $5: end_time, $6: activity_order
INSERT INTO trip_activities (trip_stop_id, activity_id, activity_date, start_time, end_time, activity_order)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, trip_stop_id, activity_id, activity_date, start_time, end_time, activity_order;

-- Name: remove_trip_stop
-- Parameters: $1: stop_id, $2: trip_id
DELETE FROM trip_stops
WHERE id = $1 AND trip_id = $2;

-- Name: remove_scheduled_activity
-- Parameters: $1: trip_activity_id, $2: trip_stop_id
DELETE FROM trip_activities
WHERE id = $1 AND trip_stop_id = $2;

-- Name: get_trip_summary_with_cities
-- Parameters: $1: trip_id, $2: user_id
SELECT 
    t.id AS trip_id,
    t.name AS trip_name,
    t.start_date AS trip_start,
    t.end_date AS trip_end,
    ts.id AS stop_id,
    ts.stop_order,
    ts.arrival_date,
    ts.departure_date,
    c.id AS city_id,
    c.name AS city_name,
    c.region AS city_region,
    c.image_url AS city_image
FROM trips t
JOIN trip_stops ts ON t.id = ts.trip_id
JOIN cities c ON ts.city_id = c.id
WHERE t.id = $1 AND t.user_id = $2
ORDER BY ts.stop_order ASC;

-- Name: get_daily_itinerary
-- Parameters: $1: trip_id
SELECT 
    ts.id AS stop_id,
    ts.stop_order,
    c.name AS city_name,
    ta.id AS trip_activity_id,
    ta.activity_date,
    ta.start_time,
    ta.end_time,
    ta.activity_order,
    a.id AS activity_id,
    a.name AS activity_name,
    a.activity_type,
    a.cost AS estimated_cost,
    a.duration_minutes
FROM trip_stops ts
JOIN cities c ON ts.city_id = c.id
JOIN trip_activities ta ON ts.id = ta.trip_stop_id
JOIN activities a ON ta.activity_id = a.id
WHERE ts.trip_id = $1
ORDER BY ta.activity_date ASC, ta.start_time ASC NULLS LAST, ta.activity_order ASC;

-- Name: get_shared_public_trip
-- Parameters: $1: share_token
SELECT 
    t.id AS trip_id,
    t.name AS trip_name,
    t.description,
    t.start_date,
    t.end_date,
    t.cover_photo,
    u.first_name AS planner_name,
    ts.stop_order,
    c.name AS stop_city,
    ts.arrival_date,
    ts.departure_date
FROM trip_shares s
JOIN trips t ON s.trip_id = t.id
JOIN users u ON t.user_id = u.id
JOIN trip_stops ts ON t.id = ts.trip_id
JOIN cities c ON ts.city_id = c.id
WHERE s.share_token = $1 AND s.is_public = TRUE
ORDER BY ts.stop_order ASC;

-- Name: get_city_stop_chronology
-- Parameters: $1: trip_id
SELECT 
    ts.stop_order,
    c.name AS city_name,
    ts.arrival_date,
    ts.departure_date,
    (ts.departure_date - ts.arrival_date + 1) AS nights_count
FROM trip_stops ts
JOIN cities c ON ts.city_id = c.id
WHERE ts.trip_id = $1
ORDER BY ts.stop_order ASC;
