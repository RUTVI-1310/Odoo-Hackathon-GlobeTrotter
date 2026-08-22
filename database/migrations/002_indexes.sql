-- 002_indexes.sql
-- Adds indexes for the main application query paths.

BEGIN;

CREATE INDEX idx_trips_user_id ON trips(user_id);
CREATE INDEX idx_trip_stops_trip_id ON trip_stops(trip_id);
CREATE INDEX idx_trip_stops_city_id ON trip_stops(city_id);
CREATE INDEX idx_activities_city_id ON activities(city_id);
CREATE INDEX idx_trip_activities_stop_id ON trip_activities(trip_stop_id);
CREATE INDEX idx_trip_activities_activity_id ON trip_activities(activity_id);
CREATE INDEX idx_expenses_trip_id ON expenses(trip_id);
CREATE INDEX idx_expenses_category_id ON expenses(category_id);
CREATE INDEX idx_trip_shares_trip_id ON trip_shares(trip_id);

COMMIT;

