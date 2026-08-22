# GlobeTrotter — PostgreSQL Data Manipulation & Analysis Guide

**Author / Role:** Tanish (Data Manipulation & Analysis)  
**Project:** GlobeTrotter (Travel Planning Application — India Focus)  
**Architecture:** React / Vite (Frontend) → FastAPI (Backend) → PostgreSQL (Database)  
**Schema Ownership:** Heer (Database Schema, Tables, Constraints & Migrations)  
**Status:** Active Implementation Guide  

---

## 1. Executive Summary & Context

GlobeTrotter is an interactive, multi-city travel planning platform customized for travel across India. The application allows users to create multi-city itineraries, select local activities, track daily expenses across categories, and monitor their trip budget in real time.

```
+------------------+         HTTP / JSON         +-------------------+         Parameterized SQL         +--------------------+
|   React / Vite   |  <=======================>  |      FastAPI      |  <=============================>  |     PostgreSQL     |
|    (Frontend)    |       REST Endpoints        |  (Backend / Data  |          (Port 5432)            | (Relational Store) |
|                  |                             |   Access Layer)   |                                   |                    |
+------------------+                             +-------------------+                                   +--------------------+
```

### Purpose of this Document
This guide defines how **Tanish** implements data manipulation (CRUD) and analytical SQL queries against the relational schema created by **Heer**. It serves as a practical, hackathon-focused reference for:
1. Core data manipulation operations (Trips, Stops, Itineraries, Expenses).
2. Filtering, searching, and pagination queries for Indian destinations and activities.
3. Multi-table `JOIN` queries that assemble complex itinerary and budget views.
4. Mathematical and aggregate analysis (`SUM`, `AVG`, `ROUND`, `COALESCE`, etc.).
5. Budget variance, daily spend, and status calculations.
6. Clean integration with FastAPI endpoints and repository layers.
7. Explicit boundaries on what **not** to build during the hackathon.

---

## 2. Unknowns & Schema Dependencies

> **Note:** The SQL in this document directly references the canonical schema in [`database/schema/schema.sql`](file:///c:/Users/TANISH/Documents/Database/odoo-hackathon/database/schema/schema.sql). Any changes made by the schema owner will propagate to these queries.

### Canonical Tables & Foreign Key Dependencies
| Table Name | Primary Key | Key Foreign Keys | Purpose in GlobeTrotter |
|---|---|---|---|
| `users` | `id` | None | User profile, authentication, contact details |
| `cities` | `id` | None | Indian city catalog (`cost_index`, `popularity_score`) |
| `trips` | `id` | `user_id -> users(id)` | Master trip records with start/end dates |
| `trip_stops` | `id` | `trip_id -> trips(id)`, `city_id -> cities(id)` | Ordered city visits within a trip |
| `activities` | `id` | `city_id -> cities(id)` | Master catalog of attractions/things to do per city |
| `trip_activities` | `id` | `trip_stop_id -> trip_stops(id)`, `activity_id -> activities(id)` | Scheduled activity instances in a stop |
| `expense_categories` | `id` | None | Lookup table (`Transport`, `Stay`, `Activities`, `Meals`, `Other`) |
| `expenses` | `id` | `trip_id -> trips(id)`, `category_id -> expense_categories(id)` | Recorded monetary expenses for a trip |
| `trip_budgets` | `id` | `trip_id -> trips(id)` (UNIQUE) | 1:1 planned budget limit per trip |
| `trip_shares` | `id` | `trip_id -> trips(id)` | Public trip sharing tokens |

---

## 3. Data Manipulation (CRUD Operations) `[Required]`

Data manipulation statements handle the core state changes in GlobeTrotter when users build and update their travel plans.

### 3.1 `INSERT` — Creating Records

#### A. Create a New Trip
When a user starts planning a new holiday across India:
```sql
-- Parameters: $1: user_id, $2: name, $3: description, $4: start_date, $5: end_date, $6: cover_photo
INSERT INTO trips (user_id, name, description, start_date, end_date, cover_photo)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, name, start_date, end_date, created_at;
```

#### B. Add a City Stop to a Trip
Adding a destination (e.g., Jaipur as Stop #1, Udaipur as Stop #2):
```sql
-- Parameters: $1: trip_id, $2: city_id, $3: stop_order, $4: arrival_date, $5: departure_date
INSERT INTO trip_stops (trip_id, city_id, stop_order, arrival_date, departure_date)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, trip_id, city_id, stop_order, arrival_date, departure_date;
```

#### C. Schedule an Activity in an Itinerary Stop
Adding an activity (e.g., Amber Fort Tour on Day 2):
```sql
-- Parameters: $1: trip_stop_id, $2: activity_id, $3: activity_date, $4: start_time, $5: end_time, $6: activity_order
INSERT INTO trip_activities (trip_stop_id, activity_id, activity_date, start_time, end_time, activity_order)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, trip_stop_id, activity_id, activity_date, start_time, end_time, activity_order;
```

#### D. Add a Trip Expense
Recording a hotel bill, taxi fare, or meal:
```sql
-- Parameters: $1: trip_id, $2: category_id, $3: description, $4: amount, $5: expense_date
INSERT INTO expenses (trip_id, category_id, description, amount, expense_date)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, trip_id, category_id, description, amount, expense_date;
```

#### E. Initialize or Upsert Trip Budget
Setting the spending target for a trip:
```sql
-- Parameters: $1: trip_id, $2: total_budget
INSERT INTO trip_budgets (trip_id, total_budget)
VALUES ($1, $2)
ON CONFLICT (trip_id) 
DO UPDATE SET total_budget = EXCLUDED.total_budget
RETURNING id, trip_id, total_budget;
```

---

### 3.2 `SELECT` — Retrieving Records

#### Retrieve All Trips for a Specific User
Used on the user dashboard/trip listing screen:
```sql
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
```

---

### 3.3 `UPDATE` — Modifying Records

#### A. Update Trip Dates and Details
When a user reschedules or renames a trip:
```sql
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
```

#### B. Update an Expense Entry
When a user corrects an expense amount or category:
```sql
-- Parameters: $1: expense_id, $2: trip_id, $3: category_id, $4: description, $5: amount, $6: expense_date
UPDATE expenses
SET 
    category_id = $3,
    description = $4,
    amount = $5,
    expense_date = $6
WHERE id = $1 AND trip_id = $2
RETURNING id, description, amount, expense_date;
```

---

### 3.4 `DELETE` — Removing Records

#### A. Remove a Scheduled Activity from a Stop
```sql
-- Parameters: $1: trip_activity_id, $2: trip_stop_id
DELETE FROM trip_activities
WHERE id = $1 AND trip_stop_id = $2;
```

#### B. Remove an Expense
```sql
-- Parameters: $1: expense_id, $2: trip_id
DELETE FROM expenses
WHERE id = $1 AND trip_id = $2;
```

#### C. Remove a Trip Stop (Cascades to child trip_activities)
```sql
-- Parameters: $1: stop_id, $2: trip_id
DELETE FROM trip_stops
WHERE id = $1 AND trip_id = $2;
```

---

## 4. Filtering and Search Queries `[Required]`

FastAPI will query the Indian cities catalog and activities database using structured filters.

### 4.1 SQL Keyword Quick Reference
| SQL Clause / Operator | GlobeTrotter Use Case | Example Target |
|---|---|---|
| `WHERE` | Base condition for user/trip scoping | Filter by `trip_id`, `user_id` |
| `ILIKE` | Case-insensitive search for Indian destinations and activities | `name ILIKE '%goa%'` |
| `IN (...)` | Filter by multiple selected categories or regions | `category_id IN (1, 2, 4)` |
| `BETWEEN ... AND ...` | Range filters for dates, cost, or duration | `cost BETWEEN 200 AND 1500` |
| `IS NULL / IS NOT NULL` | Handling optional fields | `profile_photo IS NOT NULL` |
| `ORDER BY` | Sorting results logically | `popularity_score DESC, name ASC` |
| `LIMIT & OFFSET` | Pagination for large lists | `LIMIT 10 OFFSET 20` |
| `DISTINCT` | Eliminating duplicate results | Unique regions visited |

---

### 4.2 Practical Search & Filter Queries

#### A. Indian City Search with Region & Cost Index Filtering
Used by the frontend destination selector autocomplete:
```sql
-- Parameters: $1: search_term ('%jaipur%'), $2: region (or NULL), $3: max_cost_index (or NULL), $4: limit, $5: offset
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
```

#### B. Activity Catalog Search by City, Cost Range & Duration
Allows travelers to discover things to do in a city within their budget and schedule:
```sql
-- Parameters: $1: city_id, $2: search_term ('%fort%'), $3: min_cost, $4: max_cost, $5: max_duration_mins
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
```

#### C. Filter Expenses by Date Range and Category
Used in the Trip Expense Tracker tab:
```sql
-- Parameters: $1: trip_id, $2: start_date, $3: end_date, $4: category_ids_array (e.g. ARRAY[1,2,3])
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
```

#### D. Get Recent Active & Upcoming Trips
```sql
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
```

---

## 5. Multi-Table JOIN Queries `[Required]`

While schema tables are normalized into discrete entities, the FastAPI backend must serve composite JSON structures to React components. JOINs combine these relational records in single, efficient round-trips.

```
       [users]
          | (1:N)
       [trips] <-------------------+ (1:N)
          | (1:N)                  |
     [trip_stops]              [expenses]
          | (N:1)                  | (N:1)
       [cities] <---+     [expense_categories]
          |         |
          | (1:N)   |
     [activities]   |
          | (N:1)   |
  [trip_activities] |
          | (N:1)   |
          +---------+
```

### 5.1 Query: Complete Trip Summary with Ordered Stops and Cities
Provides data for the Trip Overview screen:
```sql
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
```

### 5.2 Query: Daily Itinerary with Scheduled Activities & Location
Provides the detailed Day-by-Day schedule view:
```sql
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
```

### 5.3 Query: Trip Expenses with Category Details
```sql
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
```

### 5.4 Query: Shared Public Trip View
Fetches a read-only itinerary using a unique share token:
```sql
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
```

---

## 6. Aggregate Analysis Functions `[Required]`

Aggregate functions compute summary statistics across sets of rows. They power the financial and logistical metric cards on the GlobeTrotter dashboard.

### 6.1 Function Deep-Dive Table

| Function | Simple Definition | Why GlobeTrotter Needs It | Realistic SQL Example | Expected Result |
|---|---|---|---|---|
| `COUNT()` | Counts matching rows or non-null values. | Number of cities in a trip; total activities planned; number of expense entries. | `SELECT COUNT(id) FROM trip_stops WHERE trip_id = 5;` | `3` (Stops in itinerary) |
| `SUM()` | Calculates the arithmetic total of numeric values. | Total spending for a trip; total estimated activity costs. | `SELECT SUM(amount) FROM expenses WHERE trip_id = 5;` | `14500.00` (Total ₹ spent) |
| `AVG()` | Computes the arithmetic average of numeric values. | Average spend per transaction; average activity cost in a city. | `SELECT AVG(amount) FROM expenses WHERE trip_id = 5;` | `1208.33` (Mean expense) |
| `MIN()` | Returns the smallest value in a column. | Finding the cheapest activity in a city; earliest trip start date. | `SELECT MIN(cost) FROM activities WHERE city_id = 2;` | `0.00` (Free activity) |
| `MAX()` | Returns the largest value in a column. | Finding the most expensive planned item; peak daily expense. | `SELECT MAX(amount) FROM expenses WHERE trip_id = 5;` | `5400.00` (e.g. Hotel stay) |
| `ROUND()` | Rounds a numeric value to specified decimal places. | Formatting rupee totals and percentages cleanly for UI presentation. | `SELECT ROUND(AVG(amount), 2) FROM expenses WHERE trip_id = 5;` | `1208.33` |
| `COALESCE()` | Returns the first non-NULL argument. | Prevents `NULL` when a trip has zero expenses or unbudgeted state. | `SELECT COALESCE(SUM(amount), 0.00) FROM expenses WHERE trip_id = 99;` | `0.00` (Never returns NULL) |

---

### 6.2 Key Summary Statistics Query (Single Trip Dashboard)
This query computes all key metrics for a trip's summary card in one execution:
```sql
-- Parameters: $1: trip_id
SELECT 
    t.id AS trip_id,
    t.name AS trip_name,
    (t.end_date - t.start_date + 1) AS total_days,
    COUNT(DISTINCT ts.id) AS total_cities_visited,
    COUNT(DISTINCT ta.id) AS total_activities_scheduled,
    COALESCE(tb.total_budget, 0.00) AS total_budget,
    COALESCE(SUM(e.amount), 0.00) AS total_spent,
    ROUND(COALESCE(AVG(e.amount), 0.00), 2) AS avg_expense_amount,
    COALESCE(MIN(e.amount), 0.00) AS min_single_expense,
    COALESCE(MAX(e.amount), 0.00) AS max_single_expense
FROM trips t
LEFT JOIN trip_stops ts ON t.id = ts.trip_id
LEFT JOIN trip_activities ta ON ts.id = ta.trip_stop_id
LEFT JOIN trip_budgets tb ON t.id = tb.trip_id
LEFT JOIN expenses e ON t.id = e.trip_id
WHERE t.id = $1
GROUP BY t.id, t.name, t.start_date, t.end_date, tb.total_budget;
```

---

## 7. `GROUP BY` & `HAVING` Analysis `[Required]`

`GROUP BY` groups rows that share a value into summary rows, enabling categorical breakdowns and counts.

### 7.1 Understanding `WHERE` vs `GROUP BY` vs `HAVING`

```
  All Table Rows
       |
  [ WHERE ]  <-- Filters individual rows BEFORE grouping (e.g., trip_id = 5)
       |
  [ GROUP BY ]  <-- Aggregates rows into buckets (e.g., by category_id)
       |
  [ HAVING ]  <-- Filters aggregate buckets AFTER grouping (e.g., SUM(amount) > 5000)
       |
  Final Result Rows
```

* **`WHERE`**: Filters base rows **before** any aggregation occurs.
* **`GROUP BY`**: Splits rows into summary groups based on common column values.
* **`HAVING`**: Filters groups **after** aggregation calculations are performed.

---

### 7.2 Practical GlobeTrotter `GROUP BY` Queries

#### A. Trip Expense Breakdown by Category
Powers the Donut/Pie chart on the trip budget tab:
```sql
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
```

#### B. Daily Expense Breakdown for a Trip
Powers the Daily Spend bar chart:
```sql
-- Parameters: $1: trip_id
SELECT 
    e.expense_date,
    COUNT(e.id) AS items_count,
    SUM(e.amount) AS daily_total
FROM expenses e
WHERE e.trip_id = $1
GROUP BY e.expense_date
ORDER BY e.expense_date ASC;
```

#### C. Find Expense Categories Exceeding a Threshold (`HAVING` Example)
Identifies major spending categories exceeding ₹10,000:
```sql
-- Parameters: $1: trip_id, $2: threshold_amount (e.g. 10000.00)
SELECT 
    ec.name AS category_name,
    SUM(e.amount) AS category_total
FROM expenses e
JOIN expense_categories ec ON e.category_id = ec.id
WHERE e.trip_id = $1
GROUP BY ec.name
HAVING SUM(e.amount) > $2
ORDER BY category_total DESC;
```

#### D. Number of Trips Planned Per User
```sql
SELECT 
    u.id AS user_id,
    u.username,
    u.first_name || ' ' || COALESCE(u.last_name, '') AS full_name,
    COUNT(t.id) AS total_trips
FROM users u
LEFT JOIN trips t ON u.id = t.user_id
GROUP BY u.id, u.username, u.first_name, u.last_name
ORDER BY total_trips DESC;
```

---

## 8. Budget & Variance Analysis `[Required]`

Budget tracking is a primary feature of GlobeTrotter. The calculations are written using pure, portable SQL expressions (`CASE`, arithmetic, `COALESCE`) without requiring complex stored procedures.

### 8.1 Comprehensive Trip Budget Health Query
This query delivers all data needed for the Trip Budget Tracker in React:
```sql
-- Parameters: $1: trip_id
SELECT 
    t.id AS trip_id,
    t.name AS trip_name,
    COALESCE(tb.total_budget, 0.00) AS total_budget,
    COALESCE(SUM(e.amount), 0.00) AS total_spent,
    
    -- Remaining budget (can be negative if over budget)
    (COALESCE(tb.total_budget, 0.00) - COALESCE(SUM(e.amount), 0.00)) AS remaining_budget,
    
    -- Percentage of budget utilized (guarded against division by zero)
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
```

### 8.2 Identify Over-Budget Trips for a User
```sql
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
```

---

## 9. Date & Duration Analysis `[Required]`

PostgreSQL natively supports arithmetic on `DATE` types. In GlobeTrotter, all trip and stop dates are stored as standard `DATE` types (`YYYY-MM-DD`).

### 9.1 Simple Date Operations
| Operation | SQL Syntax | GlobeTrotter Use Case |
|---|---|---|
| Trip Duration (Days) | `(end_date - start_date + 1)` | Total days in a vacation itinerary |
| Stop Duration (Days) | `(departure_date - arrival_date + 1)` | Days spent in a specific Indian city |
| Days Until Trip | `(start_date - CURRENT_DATE)` | Countdown on the user dashboard |
| Current / Past / Future | `CASE WHEN CURRENT_DATE < start_date THEN 'UPCOMING' ...` | Trip categorization badges |

### 9.2 Practical Date Queries

#### A. User Trips with Lifecycle Status and Duration
```sql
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
```

#### B. City Stop Chronology and Stay Lengths
Verifies itinerary pacing across Indian cities:
```sql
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
```

---

## 10. Analytics Queries for Dashboard `[Optional]`

These queries are optional analytical enhancements that can power administrative or trending destination widgets in GlobeTrotter.

### 10.1 Most Popular Indian Cities (by Itinerary Inclusions)
```sql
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
```

### 10.2 Most Selected Activities Across Trips
```sql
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
```

### 10.3 Overall Platform Spend & Trip Statistics
```sql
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
```

---

## 11. FastAPI Backend Integration `[Required]`

### 11.1 Architectural Boundary & Responsibilities
* **React Frontend**: Handles UI state, renders charts and forms. Never communicates with PostgreSQL directly.
* **FastAPI Backend**: Validates input using Pydantic, controls authentication, manages database connection pools (`asyncpg` or `psycopg`), and runs parameterized SQL.
* **PostgreSQL Database**: Executes optimized relational queries, enforces constraints (`CHECK`, `FOREIGN KEY`, `UNIQUE`), and returns tabular records.

```
+-------------------+                    +--------------------+                    +--------------------+
|  React Component  |                    |  FastAPI Endpoint  |                    |  PostgreSQL DB     |
+-------------------+                    +--------------------+                    +--------------------+
          |                                        |                                         |
          |  1. GET /trips/5/budget                |                                         |
          |--------------------------------------->|                                         |
          |                                        |  2. Execute Query with $1 = 5           |
          |                                        |---------------------------------------->|
          |                                        |                                         |
          |                                        |  3. Return Tabular Recordset            |
          |                                        |<----------------------------------------|
          |                                        |                                         |
          |  4. JSON Response (Pydantic Model)     |                                         |
          |<---------------------------------------|                                         |
          |                                        |                                         |
```

---

### 11.2 Endpoint to SQL Mapping Reference

#### Example 1: `GET /trips/{trip_id}/budget`
* **API Role**: Return total budget, total spent, remaining funds, and category breakdown.
* **SQL Queries Executed**:
  1. Section 8.1 (`Comprehensive Trip Budget Health Query`)
  2. Section 7.2.A (`Trip Expense Breakdown by Category`)
* **FastAPI JSON Response Payload**:
```json
{
  "trip_id": 5,
  "trip_name": "Rajasthan Cultural Tour",
  "total_budget": 50000.00,
  "total_spent": 38400.00,
  "remaining_budget": 11600.00,
  "budget_usage_percentage": 76.80,
  "budget_status": "ON_TRACK",
  "avg_cost_per_day": 5485.71,
  "categories": [
    { "category_id": 2, "category_name": "Stay", "total_amount": 22000.00, "percentage": 57.29 },
    { "category_id": 1, "category_name": "Transport", "total_amount": 9500.00, "percentage": 24.74 },
    { "category_id": 4, "category_name": "Meals", "total_amount": 4500.00, "percentage": 11.72 },
    { "category_id": 3, "category_name": "Activities", "total_amount": 2400.00, "percentage": 6.25 }
  ]
}
```

#### Example 2: `GET /trips/{trip_id}/itinerary`
* **API Role**: Returns structured multi-city itinerary with daily activities.
* **SQL Query Executed**: Section 5.2 (`Daily Itinerary with Scheduled Activities & Location`).

#### Example 3: `POST /trips/{trip_id}/expenses`
* **API Role**: Records an expense and returns updated entry.
* **SQL Query Executed**: Section 3.1.D (`Add a Trip Expense`).

---

### 11.3 Repository / Data-Access Layer Pattern
SQL queries should not be embedded directly inside route handlers. They should be encapsulated in a dedicated repository layer (e.g., `repositories/trip_repository.py`):

```python
# Example FastAPI Data Access Method (FastAPI + asyncpg)
async def get_trip_budget_summary(conn, trip_id: int) -> dict:
    query = """
        SELECT 
            t.id AS trip_id,
            t.name AS trip_name,
            COALESCE(tb.total_budget, 0.00) AS total_budget,
            COALESCE(SUM(e.amount), 0.00) AS total_spent,
            (COALESCE(tb.total_budget, 0.00) - COALESCE(SUM(e.amount), 0.00)) AS remaining_budget,
            CASE 
                WHEN COALESCE(tb.total_budget, 0.00) = 0 THEN 'NO_BUDGET_SET'
                WHEN COALESCE(SUM(e.amount), 0.00) > tb.total_budget THEN 'OVER_BUDGET'
                ELSE 'ON_TRACK'
            END AS budget_status
        FROM trips t
        LEFT JOIN trip_budgets tb ON t.id = tb.trip_id
        LEFT JOIN expenses e ON t.id = e.trip_id
        WHERE t.id = $1
        GROUP BY t.id, t.name, tb.total_budget;
    """
    row = await conn.fetchrow(query, trip_id)
    return dict(row) if row else None
```

---

## 12. Query Organization Recommendation `[Recommended]`

To maintain clean separation within the database branch, organize SQL files by functional domain in a `queries/` directory:

```
database/
├── docs/
│   ├── adr-databse-creation.md
│   ├── database-manipulation.md      <-- (This Document)
│   ├── implementation-plan-database-creation.md
│   └── table-definitions-and-relations.md
├── migrations/
│   ├── 001_initial_schema.sql
│   ├── 002_indexes.sql
│   └── 003_seed_reference_data.sql
├── queries/                          <-- Recommended structure for SQL files
│   ├── activities.sql               <-- Activity search and filtering queries
│   ├── analytics.sql                <-- Optional platform dashboard analytics
│   ├── cities.sql                   <-- City discovery and filtering queries
│   ├── expenses.sql                 <-- Expense tracking and category queries
│   ├── itinerary.sql                <-- Multi-city stops & scheduled activities
│   ├── trips.sql                    <-- CRUD and budget calculations for trips
│   └── users.sql                    <-- User profile and authentication queries
└── schema/
    └── schema.sql
```

> **Note:** The `queries/` directory structure is a documentation recommendation. Do not create these `.sql` files until specifically implementing backend repositories.

---

## 13. Query Safety & Best Practices `[Required]`

### 1. Parameterized Queries (Prevent SQL Injection)
* **Rule**: Always pass user-supplied values as positional parameters (`$1`, `$2` in `asyncpg` or `%s` in `psycopg`).
* **Never**: Concatenate or format strings (e.g. `f"SELECT * FROM trips WHERE id = {trip_id}"` is **strictly forbidden**).

### 2. Multi-Operation Transactions
* Operations that modify multiple tables (e.g. creating a trip along with its initial stop and budget) must run within a single transaction:
```sql
BEGIN;
-- 1. Insert Trip
INSERT INTO trips (user_id, name, start_date, end_date) VALUES ($1, $2, $3, $4) RETURNING id;
-- 2. Insert Initial Stop
INSERT INTO trip_stops (trip_id, city_id, stop_order, arrival_date, departure_date) VALUES ($new_trip_id, $5, 1, $3, $4);
-- 3. Insert Initial Budget
INSERT INTO trip_budgets (trip_id, total_budget) VALUES ($new_trip_id, $6);
COMMIT;
```

### 3. Cascading Deletes & Safety
* The schema specifies `ON DELETE CASCADE` on `trips.id` foreign keys (stops, expenses, budget, shares).
* Deleting a trip cleanly removes all associated child records automatically.
* In FastAPI, confirm the user owns the `trip_id` (`WHERE id = $1 AND user_id = $2`) before initiating a delete.

### 4. Shielding Raw Database Errors
* Database errors (e.g., unique violation on `username`, foreign key violation) must be caught by FastAPI exception handlers and translated into clean HTTP status codes (e.g. `400 Bad Request` or `409 Conflict`) rather than exposing raw PostgreSQL tracebacks to the client.

---

## 14. What NOT to Implement `[Hackathon Guardrails]`

To ensure timely delivery for the hackathon, avoid unnecessary complexity and adhere to these explicit exclusions:

| Excluded Feature | Reason for Exclusion | GlobeTrotter Alternative |
|---|---|---|
| **PostGIS / Spatial Extensions** | Adds complex geospatial dependencies; requires specialized geometry libraries. | Use standard relational columns (`city_id`, `region`, `cities.name`). |
| **Graph Databases (e.g. Neo4j)** | Unnecessary operational overhead for multi-city itineraries. | Use relational `trip_stops` with `stop_order INT`. |
| **Custom Stored Procedures & Triggers** | Harder to debug, test, and version-control during a fast-paced hackathon. | Keep business logic in FastAPI and use standard SQL expressions (`CASE`, `COALESCE`). |
| **Materialized Views** | Unnecessary cache-invalidation complexity for small-scale hackathon datasets. | Query indexed relational tables directly. |
| **In-Database Machine Learning** | Complex, slow to iterate, out of scope for MVP. | Use simple SQL ordering (`ORDER BY popularity_score DESC, cost_index ASC`). |
| **Complex Window Functions** | Adds unnecessary query complexity when basic `GROUP BY` and standard joins suffice. | Use standard `GROUP BY`, `SUM()`, `AVG()`, and `ORDER BY`. |

---

## 15. Summary Checklist for Tanish

- [x] Canonical schema referenced (`users`, `cities`, `trips`, `trip_stops`, `activities`, `trip_activities`, `expenses`, `expense_categories`, `trip_budgets`, `trip_shares`).
- [x] CRUD operations documented with exact table and column names.
- [x] Filtering, search, and pagination established for Indian cities and activities.
- [x] Composite `JOIN` queries defined for itinerary and expense screens.
- [x] Aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `ROUND`, `COALESCE`) defined with practical examples.
- [x] `GROUP BY` vs `HAVING` clearly explained with budget category breakdowns.
- [x] Budget variance, daily spend, and status calculations implemented using standard SQL.
- [x] Date arithmetic and duration analysis documented for trips and city stops.
- [x] Optional platform analytics queries prepared for dashboard widgets.
- [x] FastAPI contract boundaries and repository patterns established.
- [x] Strict safety rules and "What NOT to implement" guardrails defined.
