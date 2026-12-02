package com.delivery.controller;

import com.delivery.entity.*;
import com.delivery.repository.CourierLocationHistoryRepository;
import com.delivery.repository.HibernateAnalyticsRepository;
import com.delivery.repository.StoreRepository;
import com.delivery.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Real-Time GPS Mapping & Operations Radar Controller (/api/tracking).
 * Powers the live store discovery map, moving courier radar, and breadcrumb trails.
 */
@RestController
@RequestMapping("/api/tracking")
public class TrackingController {

    private final StoreRepository storeRepository;
    private final UserRepository userRepository;
    private final CourierLocationHistoryRepository locationHistoryRepository;
    private final HibernateAnalyticsRepository analyticsRepository;

    public TrackingController(StoreRepository storeRepository,
                              UserRepository userRepository,
                              CourierLocationHistoryRepository locationHistoryRepository,
                              HibernateAnalyticsRepository analyticsRepository) {
        this.storeRepository = storeRepository;
        this.userRepository = userRepository;
        this.locationHistoryRepository = locationHistoryRepository;
        this.analyticsRepository = analyticsRepository;
    }

    /**
     * Returns all stores, active orders in transit/dispatch, and active couriers
     * for the full-screen Real-Time Operations Radar Map.
     */
    @GetMapping("/live")
    public ResponseEntity<Map<String, Object>> getLiveRadarSnapshot(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false, defaultValue = "25.0") Double radiusKm) {

        Map<String, Object> snapshot = new LinkedHashMap<>();

        if (lat != null && lng != null) {
            snapshot.put("nearbyStoresSql", analyticsRepository.findNearbyStoresWithDistanceNativeSql(lat, lng, radiusKm));
        }

        List<Store> stores = storeRepository.findAll();
        List<Order> activeOrders = analyticsRepository.findActiveDeliveriesNamedQuery();
        List<User> couriers = userRepository.findByRole(Role.ROLE_DELIVERY_PARTNER);

        snapshot.put("stores", stores);
        snapshot.put("activeOrders", activeOrders);
        snapshot.put("couriers", couriers);
        snapshot.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(snapshot);
    }

    /**
     * Returns persisted GPS breadcrumb trail from MySQL/Hibernate for a given order.
     */
    @GetMapping("/orders/{orderId}/history")
    public ResponseEntity<List<CourierLocationHistory>> getOrderLocationHistory(@PathVariable Long orderId) {
        return ResponseEntity.ok(locationHistoryRepository.findByOrderIdOrderByRecordedAtAsc(orderId));
    }
}
