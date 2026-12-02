-- ============================================================================
-- Reference MySQL & Hibernate Native SQL Analytics & Geospatial Queries
-- ============================================================================

-- 1. Haversine Geospatial Store Discovery within :radiusKm
SELECT
    s.*,
    ROUND(6371 * ACOS(
        LEAST(1.0,
            COS(RADIANS(:lat)) * COS(RADIANS(s.latitude)) *
            COS(RADIANS(s.longitude) - RADIANS(:lng)) +
            SIN(RADIANS(:lat)) * SIN(RADIANS(s.latitude))
        )
    ), 2) AS distance_km
FROM stores s
WHERE s.latitude IS NOT NULL AND s.longitude IS NOT NULL
HAVING distance_km <= :radiusKm
ORDER BY distance_km ASC;

-- 2. Nearest Eligible Delivery Partners within 10km
SELECT
    u.id, u.name, u.phone, u.latitude, u.longitude,
    ROUND(6371 * ACOS(
        LEAST(1.0,
            COS(RADIANS(:storeLat)) * COS(RADIANS(u.latitude)) *
            COS(RADIANS(u.longitude) - RADIANS(:storeLng)) +
            SIN(RADIANS(:storeLat)) * SIN(RADIANS(u.latitude))
        )
    ), 2) AS pickup_distance_km
FROM users u
WHERE u.role = 'ROLE_DELIVERY_PARTNER'
ORDER BY pickup_distance_km ASC;

-- 3. Order Status Distribution & Revenue Summary
SELECT
    status,
    COUNT(*) AS order_count,
    COALESCE(SUM(total_amount), 0) AS gross_revenue
FROM orders
GROUP BY status;

-- 4. Top Selling Food & Grocery Items
SELECT
    oi.item_name,
    SUM(oi.quantity) AS units_sold,
    SUM(oi.price * oi.quantity) AS total_sales
FROM order_items oi
GROUP BY oi.item_name
ORDER BY units_sold DESC
LIMIT 10;
