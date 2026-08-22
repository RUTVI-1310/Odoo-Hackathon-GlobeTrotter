-- users.sql
-- User level aggregation queries

-- Name: get_trips_per_user
-- Parameters: None
SELECT 
    u.id AS user_id,
    u.username,
    u.first_name || ' ' || COALESCE(u.last_name, '') AS full_name,
    COUNT(t.id) AS total_trips
FROM users u
LEFT JOIN trips t ON u.id = t.user_id
GROUP BY u.id, u.username, u.first_name, u.last_name
ORDER BY total_trips DESC;
