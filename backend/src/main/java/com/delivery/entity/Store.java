package com.delivery.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "stores",
    indexes = {
        @Index(name = "idx_stores_type", columnList = "storeType"),
        @Index(name = "idx_stores_coords", columnList = "latitude, longitude")
    }
)
@NamedQuery(
    name = "Store.findOpenStoresOrderedByRating",
    query = "SELECT s FROM Store s WHERE s.isOpen = true ORDER BY s.rating DESC"
)
public class Store {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StoreType storeType;

    private String imageUrl;

    private String address;

    private Double latitude;

    private Double longitude;

    private Boolean isOpen = true;

    private Double rating = 4.5;

    private Integer deliveryTimeMinutes = 30;

    private Double minOrderAmount = 0.0;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "owner_id")
    @JsonIgnoreProperties({"password", "role"})
    private User owner;

    private LocalDateTime createdAt;

    public Store() {}

    public Store(Long id, String name, String description, StoreType storeType, String imageUrl, String address, Double latitude, Double longitude, Boolean isOpen, Double rating, Integer deliveryTimeMinutes, Double minOrderAmount, User owner, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.storeType = storeType;
        this.imageUrl = imageUrl;
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.isOpen = isOpen != null ? isOpen : true;
        this.rating = rating != null ? rating : 4.5;
        this.deliveryTimeMinutes = deliveryTimeMinutes != null ? deliveryTimeMinutes : 30;
        this.minOrderAmount = minOrderAmount != null ? minOrderAmount : 0.0;
        this.owner = owner;
        this.createdAt = createdAt;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (isOpen == null) {
            isOpen = true;
        }
        if (rating == null) {
            rating = 4.5;
        }
        if (deliveryTimeMinutes == null) {
            deliveryTimeMinutes = 30;
        }
        if (minOrderAmount == null) {
            minOrderAmount = 0.0;
        }
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String name;
        private String description;
        private StoreType storeType;
        private String imageUrl;
        private String address;
        private Double latitude;
        private Double longitude;
        private Boolean isOpen = true;
        private Double rating = 4.5;
        private Integer deliveryTimeMinutes = 30;
        private Double minOrderAmount = 0.0;
        private User owner;
        private LocalDateTime createdAt;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder storeType(StoreType storeType) { this.storeType = storeType; return this; }
        public Builder imageUrl(String imageUrl) { this.imageUrl = imageUrl; return this; }
        public Builder address(String address) { this.address = address; return this; }
        public Builder latitude(Double latitude) { this.latitude = latitude; return this; }
        public Builder longitude(Double longitude) { this.longitude = longitude; return this; }
        public Builder isOpen(Boolean isOpen) { this.isOpen = isOpen; return this; }
        public Builder rating(Double rating) { this.rating = rating; return this; }
        public Builder deliveryTimeMinutes(Integer deliveryTimeMinutes) { this.deliveryTimeMinutes = deliveryTimeMinutes; return this; }
        public Builder minOrderAmount(Double minOrderAmount) { this.minOrderAmount = minOrderAmount; return this; }
        public Builder owner(User owner) { this.owner = owner; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Store build() {
            return new Store(id, name, description, storeType, imageUrl, address, latitude, longitude, isOpen, rating, deliveryTimeMinutes, minOrderAmount, owner, createdAt);
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public StoreType getStoreType() { return storeType; }
    public void setStoreType(StoreType storeType) { this.storeType = storeType; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Boolean getIsOpen() { return isOpen; }
    public void setIsOpen(Boolean isOpen) { this.isOpen = isOpen; }

    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }

    public Integer getDeliveryTimeMinutes() { return deliveryTimeMinutes; }
    public void setDeliveryTimeMinutes(Integer deliveryTimeMinutes) { this.deliveryTimeMinutes = deliveryTimeMinutes; }

    public Double getMinOrderAmount() { return minOrderAmount; }
    public void setMinOrderAmount(Double minOrderAmount) { this.minOrderAmount = minOrderAmount; }

    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
