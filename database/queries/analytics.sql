-- analytics.sql
-- Optional administrative platform analytics 

-- Name: get_popular_indian_cities
-- Parameters: None
SELECT 
    c.id AS city_id,
    c.name AS city_name,
    c.region,
    c.popularity_score,
    COUNT(ts.id) AS total_times_visited
FROM cities c
LEFT JOIN trip_stops ts ON c.id = ts.city_id
WHERE c.country = 'India'
GROUP BY c.id, c.name, c.region, c.popularity_score
ORDER BY total_times_visited DESC, c.popularity_score DESC
LIMIT 10;

-- Name: get_most_selected_activities
-- Parameters: None
SELECT 
    a.id AS activity_id,
    a.name AS activity_name,
    c.name AS city_name,
    a.cost,
    COUNT(ta.id) AS times_scheduled
FROM activities a
JOIN cities c ON a.city_id = c.id
JOIN trip_activities ta ON a.id = ta.activity_id
GROUP BY a.id, a.name, c.name, a.cost
ORDER BY times_scheduled DESC
LIMIT 10;

-- Name: get_platform_spend_statistics
-- Parameters: None
SELECT 
    COUNT(DISTINCT t.id) AS total_trips_created,
    COUNT(DISTINCT t.user_id) AS active_travelers,
    COALESCE(SUM(e.amount), 0.00) AS total_platform_expenses,
    ROUND(COALESCE(AVG(e.amount), 0.00), 2) AS avg_expense_entry,
    ROUND(
        COALESCE(SUM(e.amount), 0.00) / NULLIF(COUNT(DISTINCT t.id), 0),
        2
    ) AS avg_total_spend_per_trip
FROM trips t
LEFT JOIN expenses e ON t.id = e.trip_id;
