package com.delivery.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "items")
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private Double price;

    private String category;

    private String imageUrl;

    private Integer stockQuantity = 100;

    private Boolean isAvailable = true;

    private Boolean isVeg = true;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "store_id", nullable = false)
    @JsonIgnoreProperties({"owner"})
    private Store store;

    public Item() {}

    public Item(Long id, String name, String description, Double price, String category, String imageUrl, Integer stockQuantity, Boolean isAvailable, Boolean isVeg, Store store) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.category = category;
        this.imageUrl = imageUrl;
        this.stockQuantity = stockQuantity != null ? stockQuantity : 100;
        this.isAvailable = isAvailable != null ? isAvailable : true;
        this.isVeg = isVeg != null ? isVeg : true;
        this.store = store;
    }

    @PrePersist
    protected void onCreate() {
        if (stockQuantity == null) stockQuantity = 100;
        if (isAvailable == null) isAvailable = true;
        if (isVeg == null) isVeg = true;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String name;
        private String description;
        private Double price;
        private String category;
        private String imageUrl;
        private Integer stockQuantity = 100;
        private Boolean isAvailable = true;
        private Boolean isVeg = true;
        private Store store;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder price(Double price) { this.price = price; return this; }
        public Builder category(String category) { this.category = category; return this; }
        public Builder imageUrl(String imageUrl) { this.imageUrl = imageUrl; return this; }
        public Builder stockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; return this; }
        public Builder isAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; return this; }
        public Builder isVeg(Boolean isVeg) { this.isVeg = isVeg; return this; }
        public Builder store(Store store) { this.store = store; return this; }

        public Item build() {
            return new Item(id, name, description, price, category, imageUrl, stockQuantity, isAvailable, isVeg, store);
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }

    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }

    public Boolean getIsVeg() { return isVeg; }
    public void setIsVeg(Boolean isVeg) { this.isVeg = isVeg; }

    public Store getStore() { return store; }
    public void setStore(Store store) { this.store = store; }
}
