package com.delivery.controller;

import com.delivery.entity.Item;
import com.delivery.entity.Store;
import com.delivery.entity.StoreType;
import com.delivery.entity.SubscriptionPlan;
import com.delivery.service.ItemService;
import com.delivery.service.StoreService;
import com.delivery.service.SubscriptionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stores")
public class StoreController {

    private final StoreService storeService;
    private final ItemService itemService;
    private final SubscriptionService subscriptionService;

    public StoreController(StoreService storeService,
                           ItemService itemService,
                           SubscriptionService subscriptionService) {
        this.storeService = storeService;
        this.itemService = itemService;
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    public ResponseEntity<List<Store>> getStores(
            @RequestParam(required = false) StoreType type,
            @RequestParam(required = false) String query) {
        return ResponseEntity.ok(storeService.getAllStores(type, query));
    }

    @GetMapping("/nearby")
    public ResponseEntity<List<Store>> getNearbyStores(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false, defaultValue = "10.0") Double radiusKm,
            @RequestParam(required = false) StoreType type) {
        return ResponseEntity.ok(storeService.getNearbyStores(lat, lng, radiusKm, type));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Store> getStoreById(@PathVariable Long id) {
        return ResponseEntity.ok(storeService.getStoreById(id));
    }

    @GetMapping("/{id}/items")
    public ResponseEntity<List<Item>> getStoreItems(@PathVariable Long id) {
        return ResponseEntity.ok(itemService.getItemsByStore(id));
    }

    @GetMapping("/{id}/plans")
    public ResponseEntity<List<SubscriptionPlan>> getStorePlans(@PathVariable Long id) {
        return ResponseEntity.ok(subscriptionService.getPlansByStore(id));
    }
}
