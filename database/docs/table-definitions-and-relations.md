# GlobeTrotter Database Table Definitions

## `users`
Purpose: authentication and profile data.

| Column | Type | Key | Purpose |
|---|---|---|---|
| id | SERIAL | PK | User identifier |
| username | VARCHAR(50) | UNIQUE | Login/display username |
| password_hash | VARCHAR(255) | | Hashed password only |
| first_name | VARCHAR(50) | | Profile name |
| last_name | VARCHAR(50) | | Profile name |
| email | VARCHAR(100) | UNIQUE | Account email |
| phone | VARCHAR(20) | | Contact information |
| city | VARCHAR(100) | | Profile city |
| country | VARCHAR(100) | | Profile country |
| additional_info | TEXT | | Optional profile information |
| profile_photo | TEXT | | Photo path/URL |
| created_at | TIMESTAMP | | Account creation time |

## `cities`
Purpose: destination catalogue used by city search and trip stops.

Important fields: country, region, cost_index, popularity_score.

## `trips`
Purpose: a user's complete travel plan.

`user_id` is a foreign key to `users.id`.

## `trip_stops`
Purpose: cities and dates inside a trip.

`trip_id` -> `trips.id`
`city_id` -> `cities.id`

`stop_order` preserves the itinerary order.

## `activities`
Purpose: activities available for a city.

`city_id` -> `cities.id`

## `trip_activities`
Purpose: selected activities for a particular trip stop.

This is the association between an itinerary stop and an activity.

`trip_stop_id` -> `trip_stops.id`
`activity_id` -> `activities.id`

## `expense_categories`
Purpose: reference categories such as Transport, Stay, Activities and Meals.

## `expenses`
Purpose: estimated/recorded trip costs.

`trip_id` -> `trips.id`
`category_id` -> `expense_categories.id`

## `trip_budgets`
Purpose: planned total budget for a trip.

One trip has at most one budget because `trip_id` is UNIQUE.

## `trip_shares`
Purpose: public/shareable trip links.

`trip_id` -> `trips.id`

## Relationship list

1. `users 1:N trips`
2. `trips 1:N trip_stops`
3. `cities 1:N trip_stops`
4. `cities 1:N activities`
5. `trip_stops 1:N trip_activities`
6. `activities 1:N trip_activities`
7. `trips 1:N expenses`
8. `expense_categories 1:N expenses`
9. `trips 1:1 trip_budgets`
10. `trips 1:N trip_shares`

No table is introduced only for a screen. Dashboard, trip listing, profile, itinerary view and calendar read existing relational data.
