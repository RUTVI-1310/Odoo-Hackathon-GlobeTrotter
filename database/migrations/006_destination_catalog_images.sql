-- Destination catalog expansion for the connected Discover experience.
INSERT INTO cities (name, country, region, description, cost_index, popularity_score, image_url, is_popular)
SELECT * FROM (VALUES
    ('Kyoto', 'Japan', 'Kansai', 'Historic temples, lantern-lit lanes, gardens, and seasonal food culture.', 78, 9.8, 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85', TRUE),
    ('Lisbon', 'Portugal', 'Lisbon', 'Sunlit viewpoints, tiled streets, Atlantic beaches, and late-night cafés.', 63, 9.5, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=85', TRUE),
    ('Cape Town', 'South Africa', 'Western Cape', 'Mountain trails, coastal drives, vineyards, and dramatic ocean views.', 58, 9.4, 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=85', TRUE),
    ('Reykjavik', 'Iceland', 'Capital Region', 'A compact base for northern lights, geothermal lagoons, and wild coastlines.', 94, 9.2, 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1200&q=85', TRUE),
    ('Paris', 'France', 'Île-de-France', 'Museums, river walks, neighborhood markets, and unmistakable café culture.', 88, 9.7, 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=85', TRUE),
    ('Cusco', 'Peru', 'Cusco', 'A high-altitude gateway to Andean history, markets, and mountain adventures.', 49, 9.1, 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&w=1200&q=85', TRUE),
    ('Denpasar', 'Indonesia', 'Bali', 'A tropical launch point for Balinese temples, rice terraces, and beaches.', 42, 9.3, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85', TRUE)
) AS destination(name, country, region, description, cost_index, popularity_score, image_url, is_popular)
WHERE NOT EXISTS (SELECT 1 FROM cities c WHERE c.name = destination.name AND c.country = destination.country);

UPDATE cities SET image_url = CASE name
    WHEN 'Mumbai' THEN 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Delhi' THEN 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Bengaluru' THEN 'https://images.unsplash.com/photo-1596176530529-78163a4f8902?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Jaipur' THEN 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Kolkata' THEN 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Calcutta' THEN 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Udaipur' THEN 'https://images.unsplash.com/photo-1602643163983-ed0babc39797?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Amritsar' THEN 'https://images.unsplash.com/photo-1588096344356-9b7b7f9b3e5d?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Rishikesh' THEN 'https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Coimbatore' THEN 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Agartala' THEN 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Imphal' THEN 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Gangtok' THEN 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Puducherry' THEN 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Chandigarh' THEN 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Coorg' THEN 'https://images.unsplash.com/photo-1596176530529-78163a4f8902?auto=format&fit=crop&w=1200&q=85'
    WHEN 'Coorg (Madikeri)' THEN 'https://images.unsplash.com/photo-1596176530529-78163a4f8902?auto=format&fit=crop&w=1200&q=85'
    ELSE image_url
END
WHERE image_url IS NULL OR image_url = '';

INSERT INTO discovery_activities (city_id, name, type, description, estimated_expense, duration_minutes, image_url, rating)
SELECT c.id, a.name, a.type, a.description, a.estimated_expense, a.duration_minutes, a.image_url, a.rating
FROM (VALUES
    ('Kyoto', 'Fushimi Inari sunrise walk', 'sightseeing', 'Walk through thousands of vermilion torii before the crowds arrive.', 0, 150, 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=900&q=85', 4.9),
    ('Kyoto', 'Arashiyama bamboo grove', 'nature', 'Explore the bamboo grove and riverside temples in western Kyoto.', 1800, 240, 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=85', 4.7),
    ('Lisbon', 'Alfama viewpoint route', 'sightseeing', 'Climb through tiled lanes and viewpoints above the old city.', 1200, 180, 'https://images.unsplash.com/photo-1558370781-d6196949e317?auto=format&fit=crop&w=900&q=85', 4.8),
    ('Cape Town', 'Table Mountain cableway', 'nature', 'Take in the peninsula from one of the world’s most iconic summits.', 2600, 210, 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=900&q=85', 4.9),
    ('Paris', 'Seine evening cruise', 'sightseeing', 'See the city lights and landmark silhouettes from the river.', 3200, 120, 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85', 4.6),
    ('Cusco', 'Sacred Valley day trip', 'adventure', 'Travel through Andean villages, terraces, and archaeological sites.', 5200, 600, 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=900&q=85', 4.8),
    ('Denpasar', 'Ubud rice terrace escape', 'nature', 'Pair living landscapes with temples, craft villages, and local food.', 2800, 420, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85', 4.7)
) AS a(city_name, name, type, description, estimated_expense, duration_minutes, image_url, rating)
JOIN cities c ON c.name = a.city_name
WHERE NOT EXISTS (SELECT 1 FROM discovery_activities d WHERE d.city_id = c.id AND d.name = a.name);
