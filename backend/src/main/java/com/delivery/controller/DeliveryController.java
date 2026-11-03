package com.delivery.controller;

import com.delivery.dto.StatusUpdateRequest;
import com.delivery.entity.Order;
import com.delivery.entity.User;
import com.delivery.service.AuthService;
import com.delivery.service.DispatchService;
import com.delivery.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryController {

    private final OrderService orderService;
    private final DispatchService dispatchService;
    private final AuthService authService;

    public DeliveryController(OrderService orderService,
                              DispatchService dispatchService,
                              AuthService authService) {
        this.orderService = orderService;
        this.dispatchService = dispatchService;
        this.authService = authService;
    }

    private User getPartner(UserDetails userDetails) {
        return authService.getUserByEmail(userDetails.getUsername());
    }

    @GetMapping("/available")
    public ResponseEntity<List<Order>> getAvailableOrders() {
        return ResponseEntity.ok(orderService.getAvailableOrdersForDelivery());
    }

    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyDeliveries(@AuthenticationPrincipal UserDetails userDetails) {
        User partner = getPartner(userDetails);
        return ResponseEntity.ok(orderService.getDeliveryPartnerOrders(partner.getId()));
    }

    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long orderId,
                                                   @Valid @RequestBody StatusUpdateRequest request,
                                                   @AuthenticationPrincipal UserDetails userDetails) {
        User partner = getPartner(userDetails);
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, request.getStatus(), partner));
    }

    @PostMapping("/orders/{orderId}/accept")
    public ResponseEntity<Order> acceptDelivery(@PathVariable Long orderId,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        User partner = getPartner(userDetails);
        return ResponseEntity.ok(dispatchService.acceptOrder(orderId, partner));
    }

    @PostMapping("/orders/{orderId}/reject")
    public ResponseEntity<Order> rejectDelivery(@PathVariable Long orderId,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        User partner = getPartner(userDetails);
        return ResponseEntity.ok(dispatchService.rejectOrder(orderId, partner));
    }

    @PostMapping("/orders/{orderId}/verify-delivery")
    public ResponseEntity<Order> verifyDeliveryWithOtp(@PathVariable Long orderId,
                                                       @RequestBody Map<String, String> body,
                                                       @AuthenticationPrincipal UserDetails userDetails) {
        User partner = getPartner(userDetails);
        String otp = body != null ? body.get("otp") : null;
        return ResponseEntity.ok(dispatchService.verifyDeliveryWithOtp(orderId, otp, partner));
    }

    @PostMapping("/orders/{orderId}/dispatch")
    public ResponseEntity<Map<String, String>> triggerDispatch(@PathVariable Long orderId) {
        Order order = orderService.getOrderById(orderId);
        dispatchService.dispatchOrder(order);
        return ResponseEntity.ok(Map.of("message", "Dispatched to nearby couriers"));
    }

    @PatchMapping("/orders/{orderId}/location")
    public ResponseEntity<Order> updateOrderLocation(@PathVariable Long orderId,
                                                     @Valid @RequestBody com.delivery.dto.LocationUpdateRequest request,
                                                     @AuthenticationPrincipal UserDetails userDetails) {
        User partner = getPartner(userDetails);
        return ResponseEntity.ok(orderService.updateOrderLocation(orderId, request.getLatitude(), request.getLongitude(), partner));
    }
}
