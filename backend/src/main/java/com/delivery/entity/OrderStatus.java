package com.delivery.entity;

public enum OrderStatus {
    PLACED,
    PREPARING,
    SEARCHING_FOR_PARTNER,
    PARTNER_ASSIGNED,
    READY_FOR_PICKUP,
    OUT_FOR_DELIVERY,
    DELIVERED,
    CANCELLED
}
