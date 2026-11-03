package com.delivery.controller;

import com.delivery.dto.StatusUpdateRequest;
import com.delivery.entity.*;
import com.delivery.service.AuthService;
import com.delivery.service.ItemService;
import com.delivery.service.OrderService;
import com.delivery.service.StoreService;
import com.delivery.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vendor")
public class VendorController {

    private final StoreService storeService;
    private final ItemService itemService;
    private final OrderService orderService;
    private final SubscriptionService subscriptionService;
    private final AuthService authService;

    public VendorController(StoreService storeService,
                            ItemService itemService,
                            OrderService orderService,
                            SubscriptionService subscriptionService,
                            AuthService authService) {
        this.storeService = storeService;
        this.itemService = itemService;
        this.orderService = orderService;
        this.subscriptionService = subscriptionService;
        this.authService = authService;
    }

    private User getVendor(UserDetails userDetails) {
        return authService.getUserByEmail(userDetails.getUsername());
    }

    @GetMapping("/stores")
    public ResponseEntity<List<Store>> getVendorStores(@AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(storeService.getStoresByOwner(vendor.getId()));
    }

    @PostMapping("/stores")
    public ResponseEntity<Store> createStore(@Valid @RequestBody Store store,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(storeService.createStore(store, vendor));
    }

    @PutMapping("/stores/{id}")
    public ResponseEntity<Store> updateStore(@PathVariable Long id,
                                             @RequestBody Store store,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(storeService.updateStore(id, store, vendor));
    }

    @PostMapping("/stores/{id}/items")
    public ResponseEntity<Item> createItem(@PathVariable Long id,
                                           @RequestBody Item item,
                                           @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(itemService.createItem(id, item, vendor));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<Item> updateItem(@PathVariable Long itemId,
                                           @RequestBody Item item,
                                           @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(itemService.updateItem(itemId, item, vendor));
    }

    @PatchMapping("/items/{itemId}/availability")
    public ResponseEntity<Item> toggleAvailability(@PathVariable Long itemId,
                                                   @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(itemService.toggleAvailability(itemId, vendor));
    }

    @PatchMapping("/items/{itemId}/stock")
    public ResponseEntity<Item> updateStock(@PathVariable Long itemId,
                                            @RequestBody Map<String, Integer> payload,
                                            @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        Integer newStock = payload.get("stockQuantity");
        return ResponseEntity.ok(itemService.updateStock(itemId, newStock != null ? newStock : 0, vendor));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<Map<String, String>> deleteItem(@PathVariable Long itemId,
                                                          @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        itemService.deleteItem(itemId, vendor);
        return ResponseEntity.ok(Map.of("message", "Item deleted successfully"));
    }

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getVendorOrders(@AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        List<Store> stores = storeService.getStoresByOwner(vendor.getId());
        List<Order> orders = new ArrayList<>();
        for (Store store : stores) {
            orders.addAll(orderService.getStoreOrders(store.getId()));
        }
        return ResponseEntity.ok(orders);
    }

    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long orderId,
                                                   @Valid @RequestBody StatusUpdateRequest request,
                                                   @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, request.getStatus(), vendor));
    }

    @PostMapping("/stores/{id}/plans")
    public ResponseEntity<SubscriptionPlan> createSubscriptionPlan(@PathVariable Long id,
                                                                   @RequestBody SubscriptionPlan plan,
                                                                   @AuthenticationPrincipal UserDetails userDetails) {
        User vendor = getVendor(userDetails);
        return ResponseEntity.ok(subscriptionService.createPlan(id, plan, vendor));
    }
}
