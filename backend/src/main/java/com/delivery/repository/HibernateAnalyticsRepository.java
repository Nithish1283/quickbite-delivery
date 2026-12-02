package com.delivery.repository;

import com.delivery.entity.Order;
import com.delivery.entity.Store;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;
import org.hibernate.stat.Statistics;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.sql.DatabaseMetaData;
import java.util.*;

/**
 * Custom Hibernate ORM + Native SQL Analytics & Geospatial Repository.
 * Demonstrates direct EntityManager, Hibernate Session, Native SQL queries,
 * Named JPQL queries, and Hibernate SessionFactory runtime statistics.
 */
@Repository
@Transactional(readOnly = true)
public class HibernateAnalyticsRepository {

    @PersistenceContext
    private EntityManager entityManager;

    /**
     * Native SQL Haversine proximity search across stores table (MySQL & H2 compatible).
     */
    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> findNearbyStoresWithDistanceNativeSql(double lat, double lng, double radiusKm) {
        String sql = """
            SELECT * FROM (
                SELECT
                    s.id,
                    s.name,
                    s.store_type,
                    s.address,
                    s.latitude,
                    s.longitude,
                    s.rating,
                    s.is_open,
                    s.delivery_time_minutes,
                    ROUND(6371 * ACOS(
                        LEAST(1.0,
                            COS(RADIANS(:lat)) * COS(RADIANS(s.latitude)) *
                            COS(RADIANS(s.longitude) - RADIANS(:lng)) +
                            SIN(RADIANS(:lat)) * SIN(RADIANS(s.latitude))
                        )
                    ), 2) AS distance_km
                FROM stores s
                WHERE s.latitude IS NOT NULL AND s.longitude IS NOT NULL
            ) nearby
            WHERE nearby.distance_km <= :radiusKm
            ORDER BY nearby.distance_km ASC
            """;

        List<Object[]> rows = entityManager.createNativeQuery(sql)
                .setParameter("lat", lat)
                .setParameter("lng", lng)
                .setParameter("radiusKm", radiusKm)
                .getResultList();

        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] r : rows) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", ((Number) r[0]).longValue());
            row.put("name", r[1]);
            row.put("storeType", r[2]);
            row.put("address", r[3]);
            row.put("latitude", r[4] != null ? ((Number) r[4]).doubleValue() : null);
            row.put("longitude", r[5] != null ? ((Number) r[5]).doubleValue() : null);
            row.put("rating", r[6] != null ? ((Number) r[6]).doubleValue() : null);
            row.put("isOpen", r[7]);
            row.put("deliveryTimeMinutes", r[8] != null ? ((Number) r[8]).intValue() : null);
            row.put("distanceKm", r[9] != null ? ((Number) r[9]).doubleValue() : 0.0);
            result.add(row);
        }
        return result;
    }

    /**
     * Named JPQL Query via Hibernate EntityManager.
     */
    public List<Order> findActiveDeliveriesNamedQuery() {
        return entityManager.createNamedQuery("Order.findActiveDeliveries", Order.class)
                .getResultList();
    }

    /**
     * Named JPQL Query for open stores ordered by rating.
     */
    public List<Store> findOpenStoresNamedQuery() {
        return entityManager.createNamedQuery("Store.findOpenStoresOrderedByRating", Store.class)
                .getResultList();
    }

    /**
     * Executes native SQL analytics aggregations across orders, order_items, and stores.
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> getPlatformSqlAnalytics() {
        Map<String, Object> analytics = new LinkedHashMap<>();

        // 1. Totals & Gross Revenue
        Object[] totals = (Object[]) entityManager.createNativeQuery(
            "SELECT COUNT(*), COALESCE(SUM(total_amount), 0), COALESCE(AVG(total_amount), 0) FROM orders"
        ).getSingleResult();

        analytics.put("totalOrders", ((Number) totals[0]).longValue());
        analytics.put("grossRevenue", Math.round(((Number) totals[1]).doubleValue() * 100.0) / 100.0);
        analytics.put("averageOrderValue", Math.round(((Number) totals[2]).doubleValue() * 100.0) / 100.0);

        // 2. Order Status Breakdown (Native SQL GROUP BY)
        List<Object[]> statusRows = entityManager.createNativeQuery(
            "SELECT status, COUNT(*), COALESCE(SUM(total_amount), 0) FROM orders GROUP BY status"
        ).getResultList();

        List<Map<String, Object>> ordersByStatus = new ArrayList<>();
        for (Object[] r : statusRows) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("status", String.valueOf(r[0]));
            m.put("count", ((Number) r[1]).longValue());
            m.put("revenue", Math.round(((Number) r[2]).doubleValue() * 100.0) / 100.0);
            ordersByStatus.add(m);
        }
        analytics.put("ordersByStatus", ordersByStatus);

        // 3. Top Selling Items (Native SQL JOIN / GROUP BY)
        List<Object[]> topItemsRows = entityManager.createNativeQuery(
            "SELECT item_name, COALESCE(SUM(quantity), 0) AS qty, COALESCE(SUM(price * quantity), 0) AS sales " +
            "FROM order_items GROUP BY item_name ORDER BY qty DESC"
        ).setMaxResults(8).getResultList();

        List<Map<String, Object>> topItems = new ArrayList<>();
        for (Object[] r : topItemsRows) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("itemName", String.valueOf(r[0]));
            m.put("unitsSold", ((Number) r[1]).longValue());
            m.put("totalSales", Math.round(((Number) r[2]).doubleValue() * 100.0) / 100.0);
            topItems.add(m);
        }
        analytics.put("topSellingItems", topItems);

        // 4. Store Revenue Breakdown
        List<Object[]> storeRevRows = entityManager.createNativeQuery(
            "SELECT s.name, s.store_type, COUNT(o.id) AS order_cnt, COALESCE(SUM(o.total_amount), 0) AS rev " +
            "FROM stores s LEFT JOIN orders o ON s.id = o.store_id " +
            "GROUP BY s.id, s.name, s.store_type ORDER BY rev DESC"
        ).getResultList();

        List<Map<String, Object>> storeRevenues = new ArrayList<>();
        for (Object[] r : storeRevRows) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("storeName", String.valueOf(r[0]));
            m.put("storeType", String.valueOf(r[1]));
            m.put("orderCount", ((Number) r[2]).longValue());
            m.put("revenue", Math.round(((Number) r[3]).doubleValue() * 100.0) / 100.0);
            storeRevenues.add(m);
        }
        analytics.put("storeBreakdown", storeRevenues);

        return analytics;
    }

    /**
     * Returns live Hibernate ORM SessionFactory statistics & underlying JDBC DatabaseMetaData.
     */
    public Map<String, Object> getHibernateAndDatabaseStats() {
        Map<String, Object> statsMap = new LinkedHashMap<>();

        Session session = entityManager.unwrap(Session.class);
        Statistics stats = session.getSessionFactory().getStatistics();

        statsMap.put("hibernateVersion", org.hibernate.Version.getVersionString());
        statsMap.put("statisticsEnabled", stats.isStatisticsEnabled());
        statsMap.put("queriesExecuted", stats.getQueryExecutionCount());
        statsMap.put("entityInserts", stats.getEntityInsertCount());
        statsMap.put("entityUpdates", stats.getEntityUpdateCount());
        statsMap.put("entityLoads", stats.getEntityLoadCount());
        statsMap.put("sessionsOpened", stats.getSessionOpenCount());
        statsMap.put("transactionsCount", stats.getTransactionCount());

        Map<String, String> dbMeta = session.doReturningWork(connection -> {
            Map<String, String> info = new LinkedHashMap<>();
            DatabaseMetaData meta = connection.getMetaData();
            info.put("databaseProductName", meta.getDatabaseProductName());
            info.put("databaseProductVersion", meta.getDatabaseProductVersion());
            info.put("driverName", meta.getDriverName());
            info.put("jdbcUrl", meta.getURL());
            return info;
        });
        statsMap.putAll(dbMeta);

        return statsMap;
    }
}
