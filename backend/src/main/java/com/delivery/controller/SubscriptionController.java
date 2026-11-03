package com.delivery.controller;

import com.delivery.dto.SubscriptionRequest;
import com.delivery.entity.SubscriptionPlan;
import com.delivery.entity.User;
import com.delivery.entity.UserSubscription;
import com.delivery.service.AuthService;
import com.delivery.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;
    private final AuthService authService;

    public SubscriptionController(SubscriptionService subscriptionService, AuthService authService) {
        this.subscriptionService = subscriptionService;
        this.authService = authService;
    }

    private User getCustomer(UserDetails userDetails) {
        return authService.getUserByEmail(userDetails.getUsername());
    }

    @GetMapping("/plans")
    public ResponseEntity<List<SubscriptionPlan>> getActivePlans() {
        return ResponseEntity.ok(subscriptionService.getAllActivePlans());
    }

    @PostMapping("/subscribe")
    public ResponseEntity<UserSubscription> subscribe(@Valid @RequestBody SubscriptionRequest request,
                                                      @AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return ResponseEntity.ok(subscriptionService.subscribe(request, customer));
    }

    @PostMapping("/activate-all")
    public ResponseEntity<List<UserSubscription>> activateAllSubscriptions(@AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return ResponseEntity.ok(subscriptionService.activateAllSubscriptions(customer));
    }

    @GetMapping("/my")
    public ResponseEntity<List<UserSubscription>> getMySubscriptions(@AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return ResponseEntity.ok(subscriptionService.getUserSubscriptions(customer.getId()));
    }

    @GetMapping("/active")
    public ResponseEntity<UserSubscription> getActiveSubscription(@AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return subscriptionService.getActiveSubscription(customer.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping("/{id}/redeem")
    public ResponseEntity<UserSubscription> redeemMeal(@PathVariable Long id,
                                                       @AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return ResponseEntity.ok(subscriptionService.redeemDailyMeal(id, customer));
    }

    @PostMapping("/{id}/toggle-pause")
    public ResponseEntity<UserSubscription> togglePause(@PathVariable Long id,
                                                        @AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return ResponseEntity.ok(subscriptionService.togglePause(id, customer));
    }
}
