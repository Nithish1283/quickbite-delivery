package com.delivery.controller;

import com.delivery.dto.StatusUpdateRequest;
import com.delivery.entity.*;
import com.delivery.repository.*;
import com.delivery.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Full-Stack Admin Management Portal Controller (/api/admin).
 * Provides unified CRUD across Users, Stores, Items, and Orders, plus
 * real-time MySQL & Hibernate ORM analytics and diagnostics.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final StoreRepository storeRepository;
    private final ItemRepository itemRepository;
    private final OrderRepository orderRepository;
    private final SubscriptionPlanRepository subscriptionPlanRepository;
    private final HibernateAnalyticsRepository hibernateAnalyticsRepository;
    private final OrderService orderService;
    private final PasswordEncoder passwordEncoder;

    public AdminController(UserRepository userRepository,
                           StoreRepository storeRepository,
                           ItemRepository itemRepository,
                           OrderRepository orderRepository,
                           SubscriptionPlanRepository subscriptionPlanRepository,
                           HibernateAnalyticsRepository hibernateAnalyticsRepository,
                           OrderService orderService,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.storeRepository = storeRepository;
        this.itemRepository = itemRepository;
        this.orderRepository = orderRepository;
        this.subscriptionPlanRepository = subscriptionPlanRepository;
        this.hibernateAnalyticsRepository = hibernateAnalyticsRepository;
        this.orderService = orderService;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        Map<String, Object> overview = new LinkedHashMap<>();
        overview.put("userCount", userRepository.count());
        overview.put("storeCount", storeRepository.count());
        overview.put("itemCount", itemRepository.count());
        overview.put("orderCount", orderRepository.count());
        overview.put("planCount", subscriptionPlanRepository.count());
        overview.put("analytics", hibernateAnalyticsRepository.getPlatformSqlAnalytics());
        overview.put("hibernateStats", hibernateAnalyticsRepository.getHibernateAndDatabaseStats());
        return ResponseEntity.ok(overview);
    }

    // ==================== USERS CRUD ====================

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PostMapping("/users")
    public ResponseEntity<User> createUser(@RequestBody Map<String, Object> payload) {
        String email = String.valueOf(payload.get("email"));
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists: " + email);
        }

        String rawPassword = payload.get("password") != null ? String.valueOf(payload.get("password")) : "password123";
        Role role = payload.get("role") != null ? Role.valueOf(String.valueOf(payload.get("role"))) : Role.ROLE_CUSTOMER;

        User user = User.builder()
                .name(String.valueOf(payload.get("name")))
                .email(email)
                .password(passwordEncoder.encode(rawPassword))
                .phone(payload.get("phone") != null ? String.valueOf(payload.get("phone")) : null)
                .role(role)
                .address(payload.get("address") != null ? String.valueOf(payload.get("address")) : "Bengaluru Central")
                .latitude(payload.get("latitude") != null ? Double.valueOf(payload.get("latitude").toString()) : 12.9716)
                .longitude(payload.get("longitude") != null ? Double.valueOf(payload.get("longitude").toString()) : 77.5946)
                .build();

        return ResponseEntity.ok(userRepository.save(user));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + id));

        if (payload.get("name") != null) existing.setName(String.valueOf(payload.get("name")));
        if (payload.get("phone") != null) existing.setPhone(String.valueOf(payload.get("phone")));
        if (payload.get("address") != null) existing.setAddress(String.valueOf(payload.get("address")));
        if (payload.get("role") != null) existing.setRole(Role.valueOf(String.valueOf(payload.get("role"))));
        if (payload.get("latitude") != null) existing.setLatitude(Double.valueOf(payload.get("latitude").toString()));
        if (payload.get("longitude") != null) existing.setLongitude(Double.valueOf(payload.get("longitude").toString()));

        return ResponseEntity.ok(userRepository.save(existing));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            throw new IllegalArgumentException("User not found: " + id);
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
    }

    // ==================== STORES CRUD ====================

    @GetMapping("/stores")
    public ResponseEntity<List<Store>> getAllStores() {
        return ResponseEntity.ok(storeRepository.findAll());
    }

    @PostMapping("/stores")
    public ResponseEntity<Store> createStore(@RequestBody Store store) {
        if (store.getOwner() == null) {
            User defaultOwner = userRepository.findByRole(Role.ROLE_VENDOR).stream()
                    .findFirst()
                    .orElse(userRepository.findAll().stream().findFirst().orElse(null));
            store.setOwner(defaultOwner);
        }
        return ResponseEntity.ok(storeRepository.save(store));
    }

    @PutMapping("/stores/{id}")
    public ResponseEntity<Store> updateStore(@PathVariable Long id, @RequestBody Store updated) {
        Store existing = storeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Store not found: " + id));

        if (updated.getName() != null) existing.setName(updated.getName());
        if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
        if (updated.getStoreType() != null) existing.setStoreType(updated.getStoreType());
        if (updated.getAddress() != null) existing.setAddress(updated.getAddress());
        if (updated.getLatitude() != null) existing.setLatitude(updated.getLatitude());
        if (updated.getLongitude() != null) existing.setLongitude(updated.getLongitude());
        if (updated.getIsOpen() != null) existing.setIsOpen(updated.getIsOpen());
        if (updated.getRating() != null) existing.setRating(updated.getRating());
        if (updated.getDeliveryTimeMinutes() != null) existing.setDeliveryTimeMinutes(updated.getDeliveryTimeMinutes());
        if (updated.getImageUrl() != null) existing.setImageUrl(updated.getImageUrl());

        return ResponseEntity.ok(storeRepository.save(existing));
    }

    @DeleteMapping("/stores/{id}")
    public ResponseEntity<Map<String, String>> deleteStore(@PathVariable Long id) {
        if (!storeRepository.existsById(id)) {
            throw new IllegalArgumentException("Store not found: " + id);
        }
        storeRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Store deleted successfully"));
    }

    // ==================== PRODUCTS / ITEMS CRUD ====================

    @GetMapping("/items")
    public ResponseEntity<List<Item>> getAllItems() {
        return ResponseEntity.ok(itemRepository.findAll());
    }

    @PostMapping("/items")
    public ResponseEntity<Item> createItem(@RequestBody Map<String, Object> payload) {
        Long storeId = Long.valueOf(payload.get("storeId").toString());
        Store store = storeRepository.findById(storeId)
                .orElseThrow(() -> new IllegalArgumentException("Store not found: " + storeId));

        Item item = Item.builder()
                .name(String.valueOf(payload.get("name")))
                .description(payload.get("description") != null ? String.valueOf(payload.get("description")) : "")
                .price(Double.valueOf(payload.get("price").toString()))
                .category(payload.get("category") != null ? String.valueOf(payload.get("category")) : "Specials")
                .imageUrl(payload.get("imageUrl") != null ? String.valueOf(payload.get("imageUrl")) : null)
                .stockQuantity(payload.get("stockQuantity") != null ? Integer.valueOf(payload.get("stockQuantity").toString()) : 50)
                .isAvailable(payload.get("isAvailable") != null ? Boolean.valueOf(payload.get("isAvailable").toString()) : true)
                .isVeg(payload.get("isVeg") != null ? Boolean.valueOf(payload.get("isVeg").toString()) : true)
                .store(store)
                .build();

        return ResponseEntity.ok(itemRepository.save(item));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<Item> updateItem(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        Item existing = itemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Item not found: " + id));

        if (payload.get("name") != null) existing.setName(String.valueOf(payload.get("name")));
        if (payload.get("description") != null) existing.setDescription(String.valueOf(payload.get("description")));
        if (payload.get("price") != null) existing.setPrice(Double.valueOf(payload.get("price").toString()));
        if (payload.get("category") != null) existing.setCategory(String.valueOf(payload.get("category")));
        if (payload.get("stockQuantity") != null) existing.setStockQuantity(Integer.valueOf(payload.get("stockQuantity").toString()));
        if (payload.get("isAvailable") != null) existing.setIsAvailable(Boolean.valueOf(payload.get("isAvailable").toString()));
        if (payload.get("isVeg") != null) existing.setIsVeg(Boolean.valueOf(payload.get("isVeg").toString()));
        if (payload.get("imageUrl") != null) existing.setImageUrl(String.valueOf(payload.get("imageUrl")));

        return ResponseEntity.ok(itemRepository.save(existing));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<Map<String, String>> deleteItem(@PathVariable Long id) {
        if (!itemRepository.existsById(id)) {
            throw new IllegalArgumentException("Item not found: " + id);
        }
        itemRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Item deleted successfully"));
    }

    // ==================== ORDERS MANAGEMENT ====================

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id,
                                                   @Valid @RequestBody StatusUpdateRequest request) {
        User admin = userRepository.findByRole(Role.ROLE_ADMIN).stream()
                .findFirst()
                .orElse(null);
        if (admin == null) {
            Order order = orderService.getOrderById(id);
            order.setStatus(request.getStatus());
            return ResponseEntity.ok(orderRepository.save(order));
        }
        return ResponseEntity.ok(orderService.updateOrderStatus(id, request.getStatus(), admin));
    }

    @DeleteMapping("/orders/{id}")
    public ResponseEntity<Map<String, String>> deleteOrder(@PathVariable Long id) {
        if (!orderRepository.existsById(id)) {
            throw new IllegalArgumentException("Order not found: " + id);
        }
        orderRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Order deleted successfully"));
    }
}
