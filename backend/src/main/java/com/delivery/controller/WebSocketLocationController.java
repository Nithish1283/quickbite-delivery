package com.delivery.controller;

import com.delivery.service.OrderEventPublisher;
import com.delivery.service.OrderService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
public class WebSocketLocationController {

    private final OrderService orderService;
    private final OrderEventPublisher eventPublisher;

    public WebSocketLocationController(OrderService orderService, OrderEventPublisher eventPublisher) {
        this.orderService = orderService;
        this.eventPublisher = eventPublisher;
    }

    @MessageMapping("/location.update")
    public void receiveLocationStream(@Payload Map<String, Object> payload) {
        if (payload == null || !payload.containsKey("orderId")) return;

        try {
            Long orderId = Long.valueOf(payload.get("orderId").toString());
            Double lat = Double.valueOf(payload.get("latitude").toString());
            Double lng = Double.valueOf(payload.get("longitude").toString());
            Double speed = payload.get("speed") != null ? Double.valueOf(payload.get("speed").toString()) : 22.0;
            Double heading = payload.get("heading") != null ? Double.valueOf(payload.get("heading").toString()) : 0.0;

            // Persist GPS breadcrumb and broadcast real-time location packet
            orderService.recordCourierLocationPacket(orderId, lat, lng, speed, heading);
            eventPublisher.publishLocation(orderId, lat, lng, speed, heading);
        } catch (Exception e) {
            System.err.println("Error processing live location WebSocket packet: " + e.getMessage());
        }
    }
}
