-- 003_seed_reference_data.sql
-- Small deterministic reference dataset for local development/demo.

BEGIN;

INSERT INTO expense_categories (name) VALUES
    ('Transport'),
    ('Stay'),
    ('Activities'),
    ('Meals'),
    ('Other')
ON CONFLICT (name) DO NOTHING;

INSERT INTO cities
    (name, country, region, description, cost_index, popularity_score)
VALUES
    ('Mumbai', 'India', 'Maharashta', 'Financial and entertainment capital known for the Gateway of India.',100, 9.8),
    ('Delhi', 'India', 'Delhi', 'National capital rich in historic monuments like the Red Fort.',47,9.7 ),
    ('Bengaluru', 'India', 'Karnataka', 'Silicon Valley of India with parks and gardens',57,9.4),
    ('Jaipur', 'India', 'Rajasthan', 'The famous Pink City featuring royal palaces and historic forts', 32, 9.5),
    ('Calcutta', 'India', 'West Bengal', 'Cultural capital celebrated for arts, literature, and colonial architecture.',35 ,9.0),
    ('Coimbatore', 'India', 'Tamil Nadu', 'Industrial hub known for textiles, engineering, and pleasant weather.',38 ,9.1),
    ('Agartala', 'India', 'Tripura', 'City featuring Tripura State Museum and Ujjayanta Palace.',28,8.5),
    ('Imphal', 'India', 'Manipur', 'Famous for Loktak Lake, Kangla Fort, and vibrant Manipuri culture.',30,8.7),
    ('Gangtok', 'India', 'Sikkim', 'Gateway to Himalayan treks, known for monasteries and stunning views.',33,8.9),
    ('Puducherry', 'India', 'Puducherry', 'Former French colony with beaches, colonial architecture, and spiritual vibe.',31,8.8),
    ('Udaipur', 'India', 'Rajasthan', 'Romantic city with lakes, palaces, and artistic heritage.',34,9.2),
    ('Chandigarh', 'India', 'Punjab', 'Planned city known for its architecture, parks, and modern layout.',36,8.6),
    ('Amritsar', 'India', 'Punjab', 'Spiritual center of Sikhism, home to the Golden Temple.',30,9.1),
    ('Rishikesh', 'India', 'Uttarakhand', 'Yoga and pilgrimage capital situated on the banks of the Ganges.',32,9.3),
    ('Coorg (Madikeri)', 'India', 'Karnataka', 'Hill station famous for coffee plantations, waterfalls, and trekking.',35,9.0),
    ('Kolkata', 'India', 'West Bengal', 'Cultural capital with colonial heritage, literature, and festivals.',34,9.2)
ON CONFLICT DO NOTHING;

COMMIT;
