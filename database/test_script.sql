\echo 'Testing query: search_activities'
PREPARE test_search_activities AS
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
DEALLOCATE test_search_activities;

\echo 'Testing query: get_popular_indian_cities'
PREPARE test_get_popular_indian_cities AS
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
DEALLOCATE test_get_popular_indian_cities;

\echo 'Testing query: get_most_selected_activities'
PREPARE test_get_most_selected_activities AS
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
DEALLOCATE test_get_most_selected_activities;

\echo 'Testing query: get_platform_spend_statistics'
PREPARE test_get_platform_spend_statistics AS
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
DEALLOCATE test_get_platform_spend_statistics;

\echo 'Testing query: search_indian_cities'
PREPARE test_search_indian_cities AS
SELECT 
    id,
    name,
    country,
    region,
    description,
    cost_index,
    popularity_score,
    image_url
FROM cities
WHERE country = 'India'
  AND ($1::text IS NULL OR name ILIKE $1 OR region ILIKE $1)
  AND ($2::text IS NULL OR region = $2)
  AND ($3::decimal IS NULL OR cost_index <= $3)
ORDER BY popularity_score DESC, name ASC
LIMIT $4 OFFSET $5;
DEALLOCATE test_search_indian_cities;

\echo 'Testing query: add_expense'
PREPARE test_add_expense AS
INSERT INTO expenses (trip_id, category_id, description, amount, expense_date)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, trip_id, category_id, description, amount, expense_date;
DEALLOCATE test_add_expense;

\echo 'Testing query: update_expense'
PREPARE test_update_expense AS
UPDATE expenses
SET 
    category_id = $3,
    description = $4,
    amount = $5,
    expense_date = $6
WHERE id = $1 AND trip_id = $2
RETURNING id, description, amount, expense_date;
DEALLOCATE test_update_expense;

\echo 'Testing query: remove_expense'
PREPARE test_remove_expense AS
DELETE FROM expenses
WHERE id = $1 AND trip_id = $2;
DEALLOCATE test_remove_expense;

\echo 'Testing query: initialize_budget'
PREPARE test_initialize_budget AS
INSERT INTO trip_budgets (trip_id, total_budget)
VALUES ($1, $2)
ON CONFLICT (trip_id) 
DO UPDATE SET total_budget = EXCLUDED.total_budget
RETURNING id, trip_id, total_budget;
DEALLOCATE test_initialize_budget;

\echo 'Testing query: get_expenses_with_categories'
PREPARE test_get_expenses_with_categories AS
SELECT 
    e.id AS expense_id,
    e.description,
    e.amount,
    e.expense_date,
    ec.id AS category_id,
    ec.name AS category_name
FROM expenses e
JOIN expense_categories ec ON e.category_id = ec.id
WHERE e.trip_id = $1
ORDER BY e.expense_date ASC, e.id ASC;
DEALLOCATE test_get_expenses_with_categories;

\echo 'Testing query: filter_expenses'
PREPARE test_filter_expenses AS
SELECT 
    e.id,
    e.trip_id,
    e.description,
    e.amount,
    e.expense_date,
    ec.name AS category_name
FROM expenses e
JOIN expense_categories ec ON e.category_id = ec.id
WHERE e.trip_id = $1
  AND ($2::date IS NULL OR e.expense_date >= $2)
  AND ($3::date IS NULL OR e.expense_date <= $3)
  AND ($4::int[] IS NULL OR e.category_id = ANY($4))
ORDER BY e.expense_date DESC, e.id DESC;
DEALLOCATE test_filter_expenses;

\echo 'Testing query: get_expense_breakdown_by_category'
PREPARE test_get_expense_breakdown_by_category AS
SELECT 
    ec.id AS category_id,
    ec.name AS category_name,
    COUNT(e.id) AS transaction_count,
    COALESCE(SUM(e.amount), 0.00) AS total_amount,
    ROUND(
        (COALESCE(SUM(e.amount), 0.00) * 100.0) / 
        NULLIF((SELECT SUM(amount) FROM expenses WHERE trip_id = $1), 0),
        2
    ) AS percentage_of_total
FROM expense_categories ec
LEFT JOIN expenses e ON ec.id = e.category_id AND e.trip_id = $1
GROUP BY ec.id, ec.name
ORDER BY total_amount DESC;
DEALLOCATE test_get_expense_breakdown_by_category;

\echo 'Testing query: get_daily_expense_breakdown'
PREPARE test_get_daily_expense_breakdown AS
SELECT 
    e.expense_date,
    COUNT(e.id) AS items_count,
    SUM(e.amount) AS daily_total
FROM expenses e
WHERE e.trip_id = $1
GROUP BY e.expense_date
ORDER BY e.expense_date ASC;
DEALLOCATE test_get_daily_expense_breakdown;

\echo 'Testing query: get_trip_budget_health'
PREPARE test_get_trip_budget_health AS
SELECT 
    t.id AS trip_id,
    t.name AS trip_name,
    COALESCE(tb.total_budget, 0.00) AS total_budget,
    COALESCE(SUM(e.amount), 0.00) AS total_spent,
    
    -- Remaining budget (can be negative if over budget)
    (COALESCE(tb.total_budget, 0.00) - COALESCE(SUM(e.amount), 0.00)) AS remaining_budget,
    
    -- Percentage of budget utilized
    CASE 
        WHEN COALESCE(tb.total_budget, 0.00) = 0 THEN 0.00
        ELSE ROUND((COALESCE(SUM(e.amount), 0.00) * 100.0) / tb.total_budget, 2)
    END AS budget_usage_percentage,
    
    -- Trip duration in days
    (t.end_date - t.start_date + 1) AS trip_days,
    
    -- Average daily spend
    ROUND(
        COALESCE(SUM(e.amount), 0.00) / (t.end_date - t.start_date + 1),
        2
    ) AS avg_cost_per_day,
    
    -- Daily planned budget target
    CASE 
        WHEN COALESCE(tb.total_budget, 0.00) = 0 THEN 0.00
        ELSE ROUND(tb.total_budget / (t.end_date - t.start_date + 1), 2)
    END AS planned_daily_budget,
    
    -- Categorical budget status
    CASE 
        WHEN COALESCE(tb.total_budget, 0.00) = 0 THEN 'NO_BUDGET_SET'
        WHEN COALESCE(SUM(e.amount), 0.00) > tb.total_budget THEN 'OVER_BUDGET'
        WHEN (COALESCE(SUM(e.amount), 0.00) * 100.0) / tb.total_budget >= 90.0 THEN 'NEAR_LIMIT'
        ELSE 'ON_TRACK'
    END AS budget_status

FROM trips t
LEFT JOIN trip_budgets tb ON t.id = tb.trip_id
LEFT JOIN expenses e ON t.id = e.trip_id
WHERE t.id = $1
GROUP BY t.id, t.name, t.start_date, t.end_date, tb.total_budget;
DEALLOCATE test_get_trip_budget_health;

\echo 'Testing query: get_over_budget_trips'
PREPARE test_get_over_budget_trips AS
SELECT 
    t.id AS trip_id,
    t.name AS trip_name,
    tb.total_budget,
    SUM(e.amount) AS total_spent,
    (SUM(e.amount) - tb.total_budget) AS overage_amount
FROM trips t
JOIN trip_budgets tb ON t.id = tb.trip_id
JOIN expenses e ON t.id = e.trip_id
WHERE t.user_id = $1
GROUP BY t.id, t.name, tb.total_budget
HAVING SUM(e.amount) > tb.total_budget
ORDER BY overage_amount DESC;
DEALLOCATE test_get_over_budget_trips;

\echo 'Testing query: add_trip_stop'
PREPARE test_add_trip_stop AS
INSERT INTO trip_stops (trip_id, city_id, stop_order, arrival_date, departure_date)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, trip_id, city_id, stop_order, arrival_date, departure_date;
DEALLOCATE test_add_trip_stop;

\echo 'Testing query: schedule_activity'
PREPARE test_schedule_activity AS
INSERT INTO trip_activities (trip_stop_id, activity_id, activity_date, start_time, end_time, activity_order)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, trip_stop_id, activity_id, activity_date, start_time, end_time, activity_order;
DEALLOCATE test_schedule_activity;

\echo 'Testing query: remove_trip_stop'
PREPARE test_remove_trip_stop AS
DELETE FROM trip_stops
WHERE id = $1 AND trip_id = $2;
DEALLOCATE test_remove_trip_stop;

\echo 'Testing query: remove_scheduled_activity'
PREPARE test_remove_scheduled_activity AS
DELETE FROM trip_activities
WHERE id = $1 AND trip_stop_id = $2;
DEALLOCATE test_remove_scheduled_activity;

\echo 'Testing query: get_trip_summary_with_cities'
PREPARE test_get_trip_summary_with_cities AS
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
DEALLOCATE test_get_trip_summary_with_cities;

\echo 'Testing query: get_daily_itinerary'
PREPARE test_get_daily_itinerary AS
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
DEALLOCATE test_get_daily_itinerary;

\echo 'Testing query: get_shared_public_trip'
PREPARE test_get_shared_public_trip AS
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
DEALLOCATE test_get_shared_public_trip;

\echo 'Testing query: get_city_stop_chronology'
PREPARE test_get_city_stop_chronology AS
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
DEALLOCATE test_get_city_stop_chronology;

\echo 'Testing query: create_trip'
PREPARE test_create_trip AS
INSERT INTO trips (user_id, name, description, start_date, end_date, cover_photo)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, name, start_date, end_date, created_at;
DEALLOCATE test_create_trip;

\echo 'Testing query: get_user_trips'
PREPARE test_get_user_trips AS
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
DEALLOCATE test_get_user_trips;

\echo 'Testing query: update_trip'
PREPARE test_update_trip AS
UPDATE trips
SET 
    name = $3,
    description = $4,
    start_date = $5,
    end_date = $6,
    cover_photo = COALESCE($7, cover_photo)
WHERE id = $1 AND user_id = $2
RETURNING id, name, start_date, end_date;
DEALLOCATE test_update_trip;

\echo 'Testing query: get_recent_upcoming_trips'
PREPARE test_get_recent_upcoming_trips AS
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
DEALLOCATE test_get_recent_upcoming_trips;

\echo 'Testing query: get_user_trips_with_lifecycle'
PREPARE test_get_user_trips_with_lifecycle AS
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
DEALLOCATE test_get_user_trips_with_lifecycle;

\echo 'Testing query: get_trips_per_user'
PREPARE test_get_trips_per_user AS
SELECT 
    u.id AS user_id,
    u.username,
    u.first_name || ' ' || COALESCE(u.last_name, '') AS full_name,
    COUNT(t.id) AS total_trips
FROM users u
LEFT JOIN trips t ON u.id = t.user_id
GROUP BY u.id, u.username, u.first_name, u.last_name
ORDER BY total_trips DESC;
DEALLOCATE test_get_trips_per_user;
