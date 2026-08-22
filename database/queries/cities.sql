-- cities.sql
-- Indian city discovery and destination queries

-- Name: search_indian_cities
-- Parameters: $1: search_term, $2: region, $3: max_cost_index, $4: limit, $5: offset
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
