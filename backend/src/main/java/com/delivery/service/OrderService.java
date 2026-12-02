package com.delivery.service;

import com.delivery.dto.OrderItemRequest;
import com.delivery.dto.OrderRequest;
import com.delivery.entity.*;
import com.delivery.repository.CourierLocationHistoryRepository;
import com.delivery.repository.ItemRepository;
import com.delivery.repository.OrderRepository;
import com.delivery.repository.StoreRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final StoreRepository storeRepository;
    private final ItemRepository itemRepository;
    private final CourierLocationHistoryRepository locationHistoryRepository;
    private final OrderEventPublisher eventPublisher;
    private final DispatchService dispatchService;

    public OrderService(OrderRepository orderRepository,
                        StoreRepository storeRepository,
                        ItemRepository itemRepository,
                        CourierLocationHistoryRepository locationHistoryRepository,
                        OrderEventPublisher eventPublisher,
                        @Lazy DispatchService dispatchService) {
        this.orderRepository = orderRepository;
        this.storeRepository = storeRepository;
        this.itemRepository = itemRepository;
        this.locationHistoryRepository = locationHistoryRepository;
        this.eventPublisher = eventPublisher;
        this.dispatchService = dispatchService;
    }

    @Transactional
    public Order placeOrder(OrderRequest request, User customer) {
        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() -> new IllegalArgumentException("Store not found with id: " + request.getStoreId()));

        if (!Boolean.TRUE.equals(store.getIsOpen())) {
            throw new IllegalStateException("Store is currently closed and not accepting orders");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Order must have at least one item");
        }

        List<OrderItem> orderItems = new ArrayList<>();
        double subtotal = 0.0;

        Order order = Order.builder()
                .orderNumber("ORD-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 900 + 100))
                .customer(customer)
                .store(store)
                .deliveryAddress(request.getDeliveryAddress() != null ? request.getDeliveryAddress() : customer.getAddress())
                .deliveryLatitude(request.getDeliveryLatitude() != null ? request.getDeliveryLatitude() : customer.getLatitude())
                .deliveryLongitude(request.getDeliveryLongitude() != null ? request.getDeliveryLongitude() : customer.getLongitude())
                .specialInstructions(request.getSpecialInstructions())
                .currentLatitude(store.getLatitude())
                .currentLongitude(store.getLongitude())
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.COD)
                .paymentStatus(request.getPaymentMethod() == PaymentMethod.COD ? PaymentStatus.PENDING : PaymentStatus.COMPLETED)
                .status(OrderStatus.PLACED)
                .build();

        for (OrderItemRequest itemReq : request.getItems()) {
            Item item = itemRepository.findById(itemReq.getItemId())
                    .orElseThrow(() -> new IllegalArgumentException("Item not found: " + itemReq.getItemId()));

            if (!item.getStore().getId().equals(store.getId())) {
                throw new IllegalArgumentException("Item " + item.getName() + " does not belong to store " + store.getName());
            }

            if (!Boolean.TRUE.equals(item.getIsAvailable())) {
                throw new IllegalStateException("Item " + item.getName() + " is currently unavailable");
            }

            if (item.getStockQuantity() != null && item.getStockQuantity() < itemReq.getQuantity()) {
                throw new IllegalStateException("Insufficient stock for item: " + item.getName() + " (available: " + item.getStockQuantity() + ")");
            }

            if (item.getStockQuantity() != null) {
                int updatedStock = item.getStockQuantity() - itemReq.getQuantity();
                item.setStockQuantity(updatedStock);
                if (updatedStock <= 0) {
                    item.setIsAvailable(false);
                }
                itemRepository.save(item);
            }

            double itemLineTotal = item.getPrice() * itemReq.getQuantity();
            subtotal += itemLineTotal;

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .item(item)
                    .itemName(item.getName())
                    .price(item.getPrice())
                    .quantity(itemReq.getQuantity())
                    .build();

            orderItems.add(orderItem);
        }

        double deliveryFee = 30.0;
        double tax = Math.round((subtotal * 0.05) * 100.0) / 100.0;
        double total = subtotal + deliveryFee + tax;

        order.setItemsTotal(subtotal);
        order.setDeliveryFee(deliveryFee);
        order.setTax(tax);
        order.setTotalAmount(total);
        order.setOrderItems(orderItems);

        Order saved = orderRepository.save(order);

        // Real-Time Event Broadcasts: notify vendor and customer immediately!
        eventPublisher.publishOrderStatus(saved);
        eventPublisher.publishVendorNewOrder(saved);

        return saved;
    }

    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + orderId));
    }

    public Order getOrderByNumber(String orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with number: " + orderNumber));
    }

    public List<Order> getCustomerOrders(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    public List<Order> getStoreOrders(Long storeId) {
        return orderRepository.findByStoreIdOrderByCreatedAtDesc(storeId);
    }

    public List<Order> getAvailableOrdersForDelivery() {
        return orderRepository.findByStatusInOrderByCreatedAtDesc(
                List.of(OrderStatus.READY_FOR_PICKUP, OrderStatus.PREPARING, OrderStatus.SEARCHING_FOR_PARTNER)
        );
    }

    public List<Order> getDeliveryPartnerOrders(Long partnerId) {
        return orderRepository.findByDeliveryPartnerIdOrderByCreatedAtDesc(partnerId);
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus newStatus, User actor) {
        Order order = getOrderById(orderId);

        if (actor.getRole() == Role.ROLE_VENDOR) {
            if (!order.getStore().getOwner().getId().equals(actor.getId()) && actor.getRole() != Role.ROLE_ADMIN) {
                throw new SecurityException("Unauthorized vendor for this order");
            }
        } else if (actor.getRole() == Role.ROLE_DELIVERY_PARTNER) {
            if (newStatus == OrderStatus.OUT_FOR_DELIVERY) {
                order.setDeliveryPartner(actor);
            } else if (newStatus == OrderStatus.DELIVERED) {
                if (order.getDeliveryPartner() == null || !order.getDeliveryPartner().getId().equals(actor.getId())) {
                    throw new SecurityException("Only assigned delivery partner can complete delivery");
                }
                if (order.getPaymentMethod() == PaymentMethod.COD) {
                    order.setPaymentStatus(PaymentStatus.COMPLETED);
                }
            }
        }

        order.setStatus(newStatus);
        Order saved = orderRepository.save(order);

        // Broadcast real-time status update to all connected screens!
        eventPublisher.publishOrderStatus(saved);

        // If kitchen starts preparing or marks ready, trigger automatic proximity driver dispatch!
        if (newStatus == OrderStatus.PREPARING || newStatus == OrderStatus.READY_FOR_PICKUP) {
            if (saved.getDeliveryPartner() == null) {
                dispatchService.dispatchOrder(saved);
            }
        }

        return saved;
    }

    @Transactional
    public Order updateOrderLocation(Long orderId, Double lat, Double lng, User actor) {
        Order order = getOrderById(orderId);
        if (order.getDeliveryPartner() != null && !order.getDeliveryPartner().getId().equals(actor.getId()) && actor.getRole() != Role.ROLE_ADMIN) {
            throw new SecurityException("Only assigned courier can update live location");
        }
        order.setCurrentLatitude(lat);
        order.setCurrentLongitude(lng);
        Order saved = orderRepository.save(order);

        locationHistoryRepository.save(new CourierLocationHistory(saved, saved.getDeliveryPartner(), lat, lng, 22.0, 0.0));

        // Stream coordinate update via WebSocket topic!
        eventPublisher.publishLocation(orderId, lat, lng, 22.0, 0.0);

        return saved;
    }

    @Transactional
    public void recordCourierLocationPacket(Long orderId, Double lat, Double lng, Double speed, Double heading) {
        orderRepository.findById(orderId).ifPresent(order -> {
            order.setCurrentLatitude(lat);
            order.setCurrentLongitude(lng);
            orderRepository.save(order);
            locationHistoryRepository.save(new CourierLocationHistory(order, order.getDeliveryPartner(), lat, lng, speed, heading));
        });
    }
}
