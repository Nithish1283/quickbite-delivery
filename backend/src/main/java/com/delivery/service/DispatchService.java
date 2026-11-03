package com.delivery.service;

import com.delivery.entity.Order;
import com.delivery.entity.OrderStatus;
import com.delivery.entity.Role;
import com.delivery.entity.User;
import com.delivery.repository.OrderRepository;
import com.delivery.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DispatchService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final OrderEventPublisher eventPublisher;

    public DispatchService(UserRepository userRepository,
                           OrderRepository orderRepository,
                           OrderEventPublisher eventPublisher) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public void dispatchOrder(Order order) {
        if (order == null || order.getStore() == null) return;

        double storeLat = order.getStore().getLatitude() != null ? order.getStore().getLatitude() : 12.9725;
        double storeLng = order.getStore().getLongitude() != null ? order.getStore().getLongitude() : 77.5960;

        // Parse rejected IDs
        Set<String> rejected = new HashSet<>();
        if (order.getRejectedPartnerIds() != null && !order.getRejectedPartnerIds().trim().isEmpty()) {
            rejected.addAll(Arrays.asList(order.getRejectedPartnerIds().split(",")));
        }

        // Find couriers
        List<User> couriers = userRepository.findByRole(Role.ROLE_DELIVERY_PARTNER);

        // Filter and sort by distance to store
        List<User> eligibleCouriers = couriers.stream()
                .filter(c -> !rejected.contains(String.valueOf(c.getId())))
                .sorted(Comparator.comparingDouble(c -> {
                    double cLat = c.getLatitude() != null ? c.getLatitude() : 12.9700;
                    double cLng = c.getLongitude() != null ? c.getLongitude() : 77.5930;
                    return calculateDistanceKm(storeLat, storeLng, cLat, cLng);
                }))
                .collect(Collectors.toList());

        User targetCourier = eligibleCouriers.isEmpty() ? null : eligibleCouriers.get(0);

        Map<String, Object> dispatchPayload = new HashMap<>();
        dispatchPayload.put("type", "DELIVERY_REQUEST");
        dispatchPayload.put("orderId", order.getId());
        dispatchPayload.put("orderNumber", order.getOrderNumber());
        dispatchPayload.put("storeName", order.getStore().getName());
        dispatchPayload.put("storeAddress", order.getStore().getAddress());
        dispatchPayload.put("storeLat", storeLat);
        dispatchPayload.put("storeLng", storeLng);
        dispatchPayload.put("customerAddress", order.getDeliveryAddress());
        dispatchPayload.put("customerLat", order.getDeliveryLatitude());
        dispatchPayload.put("customerLng", order.getDeliveryLongitude());
        dispatchPayload.put("deliveryFee", order.getDeliveryFee());
        dispatchPayload.put("totalAmount", order.getTotalAmount());
        dispatchPayload.put("countdownSeconds", 30);
        dispatchPayload.put("timestamp", System.currentTimeMillis());

        if (targetCourier != null) {
            double dist = calculateDistanceKm(storeLat, storeLng,
                    targetCourier.getLatitude() != null ? targetCourier.getLatitude() : 12.9700,
                    targetCourier.getLongitude() != null ? targetCourier.getLongitude() : 77.5930);
            dispatchPayload.put("pickupDistanceKm", Math.round(dist * 10.0) / 10.0);
            dispatchPayload.put("partnerId", targetCourier.getId());

            eventPublisher.publishDeliveryRequest(targetCourier.getId(), dispatchPayload);
        } else {
            // No specific partner left; broadcast to general available pool
            dispatchPayload.put("pickupDistanceKm", 1.5);
            eventPublisher.publishDeliveryRequest(null, dispatchPayload);
        }
    }

    @Transactional
    public Order acceptOrder(Long orderId, User courier) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        if (order.getDeliveryPartner() != null && !order.getDeliveryPartner().getId().equals(courier.getId())) {
            throw new IllegalStateException("Order was already accepted by another courier!");
        }

        order.setDeliveryPartner(courier);
        order.setStatus(OrderStatus.PARTNER_ASSIGNED);
        Order saved = orderRepository.save(order);

        // Broadcast to customer and courier
        eventPublisher.publishOrderStatus(saved);

        return saved;
    }

    @Transactional
    public Order rejectOrder(Long orderId, User courier) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        String currentRejected = order.getRejectedPartnerIds();
        String courierIdStr = String.valueOf(courier.getId());
        if (currentRejected == null || currentRejected.trim().isEmpty()) {
            order.setRejectedPartnerIds(courierIdStr);
        } else if (!currentRejected.contains(courierIdStr)) {
            order.setRejectedPartnerIds(currentRejected + "," + courierIdStr);
        }

        Order saved = orderRepository.save(order);

        // Auto-cascade to next nearby courier
        dispatchOrder(saved);

        return saved;
    }

    @Transactional
    public Order verifyDeliveryWithOtp(Long orderId, String inputOtp, User courier) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        if (order.getDeliveryPartner() == null || !order.getDeliveryPartner().getId().equals(courier.getId())) {
            throw new SecurityException("Only the assigned courier can complete this delivery");
        }

        // Validate OTP if provided
        if (order.getDeliveryOtp() != null && !order.getDeliveryOtp().trim().isEmpty()) {
            if (inputOtp == null || !order.getDeliveryOtp().trim().equalsIgnoreCase(inputOtp.trim())) {
                throw new IllegalArgumentException("Invalid Delivery OTP. Please request the 4-digit OTP from the customer.");
            }
        }

        order.setStatus(OrderStatus.DELIVERED);
        order.setPaymentStatus(com.delivery.entity.PaymentStatus.COMPLETED);
        Order saved = orderRepository.save(order);

        eventPublisher.publishOrderStatus(saved);
        return saved;
    }

    public double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth's radius in kilometers
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
