package com.delivery.controller;

import com.delivery.dto.OrderRequest;
import com.delivery.entity.Order;
import com.delivery.entity.User;
import com.delivery.service.AuthService;
import com.delivery.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final AuthService authService;

    public OrderController(OrderService orderService, AuthService authService) {
        this.orderService = orderService;
        this.authService = authService;
    }

    private User getCustomer(UserDetails userDetails) {
        return authService.getUserByEmail(userDetails.getUsername());
    }

    @PostMapping
    public ResponseEntity<Order> placeOrder(@Valid @RequestBody OrderRequest request,
                                            @AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return ResponseEntity.ok(orderService.placeOrder(request, customer));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyOrders(@AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        return ResponseEntity.ok(orderService.getCustomerOrders(customer.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        User customer = getCustomer(userDetails);
        Order order = orderService.getOrderById(id);
        // Customer, Vendor of the store, Delivery partner, or Admin can view
        return ResponseEntity.ok(order);
    }

    @GetMapping("/number/{orderNumber}")
    public ResponseEntity<Order> getOrderByNumber(@PathVariable String orderNumber) {
        return ResponseEntity.ok(orderService.getOrderByNumber(orderNumber));
    }
}
