package com.delivery.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "orders",
    indexes = {
        @Index(name = "idx_orders_status", columnList = "status"),
        @Index(name = "idx_orders_customer", columnList = "customer_id"),
        @Index(name = "idx_orders_store", columnList = "store_id"),
        @Index(name = "idx_orders_partner", columnList = "delivery_partner_id")
    }
)
@NamedQuery(
    name = "Order.findActiveDeliveries",
    query = "SELECT o FROM Order o WHERE o.status IN (com.delivery.entity.OrderStatus.PLACED, com.delivery.entity.OrderStatus.PREPARING, com.delivery.entity.OrderStatus.SEARCHING_FOR_PARTNER, com.delivery.entity.OrderStatus.PARTNER_ASSIGNED, com.delivery.entity.OrderStatus.READY_FOR_PICKUP, com.delivery.entity.OrderStatus.OUT_FOR_DELIVERY) ORDER BY o.createdAt DESC"
)
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String orderNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", nullable = false)
    @JsonIgnoreProperties({"password"})
    private User customer;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "store_id", nullable = false)
    @JsonIgnoreProperties({"owner"})
    private Store store;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "delivery_partner_id")
    @JsonIgnoreProperties({"password"})
    private User deliveryPartner;

    @Column(nullable = false)
    private Double itemsTotal;

    private Double deliveryFee = 30.0;

    private Double tax = 15.0;

    @Column(nullable = false)
    private Double totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus paymentStatus;

    @Column(nullable = false)
    private String deliveryAddress;

    private Double deliveryLatitude;

    private Double deliveryLongitude;

    // Live tracking coordinates (updated in real-time as courier moves)
    private Double currentLatitude;

    private Double currentLongitude;

    // 4-digit verification code to confirm physical delivery handoff
    private String deliveryOtp;

    // Comma-separated list of courier IDs who declined the dispatch ping
    private String rejectedPartnerIds;

    private String specialInstructions;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonManagedReference
    private List<OrderItem> orderItems = new ArrayList<>();

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public Order() {}

    public Order(Long id, String orderNumber, User customer, Store store, User deliveryPartner, Double itemsTotal, Double deliveryFee, Double tax, Double totalAmount, OrderStatus status, PaymentMethod paymentMethod, PaymentStatus paymentStatus, String deliveryAddress, Double deliveryLatitude, Double deliveryLongitude, Double currentLatitude, Double currentLongitude, String deliveryOtp, String rejectedPartnerIds, String specialInstructions, List<OrderItem> orderItems, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.orderNumber = orderNumber;
        this.customer = customer;
        this.store = store;
        this.deliveryPartner = deliveryPartner;
        this.itemsTotal = itemsTotal;
        this.deliveryFee = deliveryFee != null ? deliveryFee : 30.0;
        this.tax = tax != null ? tax : 15.0;
        this.totalAmount = totalAmount;
        this.status = status != null ? status : OrderStatus.PLACED;
        this.paymentMethod = paymentMethod != null ? paymentMethod : PaymentMethod.COD;
        this.paymentStatus = paymentStatus != null ? paymentStatus : PaymentStatus.PENDING;
        this.deliveryAddress = deliveryAddress;
        this.deliveryLatitude = deliveryLatitude;
        this.deliveryLongitude = deliveryLongitude;
        this.currentLatitude = currentLatitude;
        this.currentLongitude = currentLongitude;
        this.deliveryOtp = deliveryOtp;
        this.rejectedPartnerIds = rejectedPartnerIds;
        this.specialInstructions = specialInstructions;
        this.orderItems = orderItems != null ? orderItems : new ArrayList<>();
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null) status = OrderStatus.PLACED;
        if (paymentStatus == null) paymentStatus = PaymentStatus.PENDING;
        if (paymentMethod == null) paymentMethod = PaymentMethod.COD;
        if (deliveryFee == null) deliveryFee = 30.0;
        if (tax == null) tax = 15.0;
        if (deliveryOtp == null) {
            deliveryOtp = String.valueOf((int) (Math.random() * 9000 + 1000));
        }
        if (currentLatitude == null && store != null) {
            currentLatitude = store.getLatitude();
            currentLongitude = store.getLongitude();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String orderNumber;
        private User customer;
        private Store store;
        private User deliveryPartner;
        private Double itemsTotal = 0.0;
        private Double deliveryFee = 30.0;
        private Double tax = 15.0;
        private Double totalAmount = 0.0;
        private OrderStatus status = OrderStatus.PLACED;
        private PaymentMethod paymentMethod = PaymentMethod.COD;
        private PaymentStatus paymentStatus = PaymentStatus.PENDING;
        private String deliveryAddress;
        private Double deliveryLatitude;
        private Double deliveryLongitude;
        private Double currentLatitude;
        private Double currentLongitude;
        private String deliveryOtp;
        private String rejectedPartnerIds;
        private String specialInstructions;
        private List<OrderItem> orderItems = new ArrayList<>();
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder orderNumber(String orderNumber) { this.orderNumber = orderNumber; return this; }
        public Builder customer(User customer) { this.customer = customer; return this; }
        public Builder store(Store store) { this.store = store; return this; }
        public Builder deliveryPartner(User deliveryPartner) { this.deliveryPartner = deliveryPartner; return this; }
        public Builder itemsTotal(Double itemsTotal) { this.itemsTotal = itemsTotal; return this; }
        public Builder deliveryFee(Double deliveryFee) { this.deliveryFee = deliveryFee; return this; }
        public Builder tax(Double tax) { this.tax = tax; return this; }
        public Builder totalAmount(Double totalAmount) { this.totalAmount = totalAmount; return this; }
        public Builder status(OrderStatus status) { this.status = status; return this; }
        public Builder paymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; return this; }
        public Builder paymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; return this; }
        public Builder deliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; return this; }
        public Builder deliveryLatitude(Double deliveryLatitude) { this.deliveryLatitude = deliveryLatitude; return this; }
        public Builder deliveryLongitude(Double deliveryLongitude) { this.deliveryLongitude = deliveryLongitude; return this; }
        public Builder currentLatitude(Double currentLatitude) { this.currentLatitude = currentLatitude; return this; }
        public Builder currentLongitude(Double currentLongitude) { this.currentLongitude = currentLongitude; return this; }
        public Builder deliveryOtp(String deliveryOtp) { this.deliveryOtp = deliveryOtp; return this; }
        public Builder rejectedPartnerIds(String rejectedPartnerIds) { this.rejectedPartnerIds = rejectedPartnerIds; return this; }
        public Builder specialInstructions(String specialInstructions) { this.specialInstructions = specialInstructions; return this; }
        public Builder orderItems(List<OrderItem> orderItems) { this.orderItems = orderItems; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }

        public Order build() {
            return new Order(id, orderNumber, customer, store, deliveryPartner, itemsTotal, deliveryFee, tax, totalAmount, status, paymentMethod, paymentStatus, deliveryAddress, deliveryLatitude, deliveryLongitude, currentLatitude, currentLongitude, deliveryOtp, rejectedPartnerIds, specialInstructions, orderItems, createdAt, updatedAt);
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }

    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }

    public Store getStore() { return store; }
    public void setStore(Store store) { this.store = store; }

    public User getDeliveryPartner() { return deliveryPartner; }
    public void setDeliveryPartner(User deliveryPartner) { this.deliveryPartner = deliveryPartner; }

    public Double getItemsTotal() { return itemsTotal; }
    public void setItemsTotal(Double itemsTotal) { this.itemsTotal = itemsTotal; }

    public Double getDeliveryFee() { return deliveryFee; }
    public void setDeliveryFee(Double deliveryFee) { this.deliveryFee = deliveryFee; }

    public Double getTax() { return tax; }
    public void setTax(Double tax) { this.tax = tax; }

    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }

    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }

    public Double getDeliveryLatitude() { return deliveryLatitude; }
    public void setDeliveryLatitude(Double deliveryLatitude) { this.deliveryLatitude = deliveryLatitude; }

    public Double getDeliveryLongitude() { return deliveryLongitude; }
    public void setDeliveryLongitude(Double deliveryLongitude) { this.deliveryLongitude = deliveryLongitude; }

    public Double getCurrentLatitude() { return currentLatitude; }
    public void setCurrentLatitude(Double currentLatitude) { this.currentLatitude = currentLatitude; }

    public Double getCurrentLongitude() { return currentLongitude; }
    public void setCurrentLongitude(Double currentLongitude) { this.currentLongitude = currentLongitude; }

    public String getDeliveryOtp() { return deliveryOtp; }
    public void setDeliveryOtp(String deliveryOtp) { this.deliveryOtp = deliveryOtp; }

    public String getRejectedPartnerIds() { return rejectedPartnerIds; }
    public void setRejectedPartnerIds(String rejectedPartnerIds) { this.rejectedPartnerIds = rejectedPartnerIds; }

    public String getSpecialInstructions() { return specialInstructions; }
    public void setSpecialInstructions(String specialInstructions) { this.specialInstructions = specialInstructions; }

    public List<OrderItem> getOrderItems() { return orderItems; }
    public void setOrderItems(List<OrderItem> orderItems) { this.orderItems = orderItems; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
