package com.delivery.dto;

import com.delivery.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;

public class SubscriptionRequest {
    @NotNull(message = "Plan ID is required")
    private Long planId;

    private PaymentMethod paymentMethod;

    public SubscriptionRequest() {}

    public SubscriptionRequest(Long planId, PaymentMethod paymentMethod) {
        this.planId = planId;
        this.paymentMethod = paymentMethod;
    }

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
}
