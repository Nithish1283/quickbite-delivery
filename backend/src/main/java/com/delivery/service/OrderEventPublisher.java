package com.delivery.service;

import com.delivery.entity.Order;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class OrderEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public OrderEventPublisher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void publishOrderStatus(Order order) {
        if (order == null) return;

        Map<String, Object> payload = new HashMap<>();
        payload.put("type", "ORDER_STATUS_UPDATE");
        payload.put("orderId", order.getId());
        payload.put("orderNumber", order.getOrderNumber());
        payload.put("status", order.getStatus());
        payload.put("paymentStatus", order.getPaymentStatus());
        payload.put("currentLatitude", order.getCurrentLatitude());
        payload.put("currentLongitude", order.getCurrentLongitude());
        payload.put("deliveryOtp", order.getDeliveryOtp());
        payload.put("updatedAt", order.getUpdatedAt() != null ? order.getUpdatedAt().toString() : null);

        if (order.getDeliveryPartner() != null) {
            Map<String, Object> partnerMap = new HashMap<>();
            partnerMap.put("id", order.getDeliveryPartner().getId());
            partnerMap.put("name", order.getDeliveryPartner().getName());
            partnerMap.put("phone", order.getDeliveryPartner().getPhone());
            payload.put("deliveryPartner", partnerMap);
        }

        // Send to order topic for customer live tracking
        messagingTemplate.convertAndSend("/topic/orders/" + order.getId(), payload);
        messagingTemplate.convertAndSend("/topic/orders/" + order.getOrderNumber(), payload);

        // Also broadcast to public available pool if status transitioned
        messagingTemplate.convertAndSend("/topic/orders/all", payload);
    }

    public void publishVendorNewOrder(Order order) {
        if (order == null || order.getStore() == null) return;

        Map<String, Object> payload = new HashMap<>();
        payload.put("type", "NEW_ORDER");
        payload.put("orderId", order.getId());
        payload.put("orderNumber", order.getOrderNumber());
        payload.put("storeId", order.getStore().getId());
        payload.put("customerName", order.getCustomer() != null ? order.getCustomer().getName() : "Customer");
        payload.put("itemsTotal", order.getItemsTotal());
        payload.put("totalAmount", order.getTotalAmount());
        payload.put("status", order.getStatus());

        messagingTemplate.convertAndSend("/topic/vendor/" + order.getStore().getId(), payload);
        messagingTemplate.convertAndSend("/topic/vendor/all", payload);
    }

    public void publishDeliveryRequest(Long partnerId, Map<String, Object> requestPayload) {
        if (partnerId != null) {
            messagingTemplate.convertAndSend("/topic/delivery/requests/" + partnerId, requestPayload);
        }
        messagingTemplate.convertAndSend("/topic/delivery/available", requestPayload);
    }

    public void publishLocation(Long orderId, Double latitude, Double longitude, Double speed, Double heading) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("type", "COURIER_LOCATION");
        payload.put("orderId", orderId);
        payload.put("latitude", latitude);
        payload.put("longitude", longitude);
        payload.put("speed", speed != null ? speed : 22.0);
        payload.put("heading", heading != null ? heading : 0.0);
        payload.put("timestamp", System.currentTimeMillis());

        messagingTemplate.convertAndSend("/topic/tracking/" + orderId, payload);
        messagingTemplate.convertAndSend("/topic/tracking/all", payload);
    }
}
