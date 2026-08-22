-- expenses.sql
-- Expense tracking, category aggregation, and budget status

-- Name: add_expense
-- Parameters: $1: trip_id, $2: category_id, $3: description, $4: amount, $5: expense_date
INSERT INTO expenses (trip_id, category_id, description, amount, expense_date)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, trip_id, category_id, description, amount, expense_date;

-- Name: update_expense
-- Parameters: $1: expense_id, $2: trip_id, $3: category_id, $4: description, $5: amount, $6: expense_date
UPDATE expenses
SET 
    category_id = $3,
    description = $4,
    amount = $5,
    expense_date = $6
WHERE id = $1 AND trip_id = $2
RETURNING id, description, amount, expense_date;

-- Name: remove_expense
-- Parameters: $1: expense_id, $2: trip_id
DELETE FROM expenses
WHERE id = $1 AND trip_id = $2;

-- Name: initialize_budget
-- Parameters: $1: trip_id, $2: total_budget
INSERT INTO trip_budgets (trip_id, total_budget)
VALUES ($1, $2)
ON CONFLICT (trip_id) 
DO UPDATE SET total_budget = EXCLUDED.total_budget
RETURNING id, trip_id, total_budget;

-- Name: get_expenses_with_categories
-- Parameters: $1: trip_id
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

-- Name: filter_expenses
-- Parameters: $1: trip_id, $2: start_date, $3: end_date, $4: category_ids_array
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

-- Name: get_expense_breakdown_by_category
-- Parameters: $1: trip_id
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

-- Name: get_daily_expense_breakdown
-- Parameters: $1: trip_id
SELECT 
    e.expense_date,
    COUNT(e.id) AS items_count,
    SUM(e.amount) AS daily_total
FROM expenses e
WHERE e.trip_id = $1
GROUP BY e.expense_date
ORDER BY e.expense_date ASC;

-- Name: get_trip_budget_health
-- Parameters: $1: trip_id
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

-- Name: get_over_budget_trips
-- Parameters: $1: user_id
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
