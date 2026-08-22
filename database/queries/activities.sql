-- activities.sql
-- Activity catalog queries

-- Name: search_activities
-- Parameters: $1: city_id, $2: search_term, $3: min_cost, $4: max_cost, $5: max_duration_mins
SELECT 
    id,
    city_id,
    name,
    description,
    activity_type,
    cost,
    duration_minutes,
    image_url
FROM activities
WHERE city_id = $1
  AND ($2::text IS NULL OR name ILIKE $2 OR description ILIKE $2)
  AND cost BETWEEN COALESCE($3, 0) AND COALESCE($4, 999999)
  AND ($5::int IS NULL OR duration_minutes <= $5)
ORDER BY cost ASC, duration_minutes ASC;
