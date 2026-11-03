package com.delivery.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "subscription_plans")
public class SubscriptionPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private Double price;

    @Column(nullable = false)
    private Integer totalMeals;

    @Column(nullable = false)
    private Integer validityDays;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MealType mealType;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "store_id", nullable = false)
    @JsonIgnoreProperties({"owner"})
    private Store store;

    private Boolean isActive = true;

    public SubscriptionPlan() {}

    public SubscriptionPlan(Long id, String name, String description, Double price, Integer totalMeals, Integer validityDays, MealType mealType, Store store, Boolean isActive) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.totalMeals = totalMeals;
        this.validityDays = validityDays;
        this.mealType = mealType;
        this.store = store;
        this.isActive = isActive != null ? isActive : true;
    }

    @PrePersist
    protected void onCreate() {
        if (isActive == null) isActive = true;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String name;
        private String description;
        private Double price;
        private Integer totalMeals;
        private Integer validityDays;
        private MealType mealType;
        private Store store;
        private Boolean isActive = true;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder price(Double price) { this.price = price; return this; }
        public Builder totalMeals(Integer totalMeals) { this.totalMeals = totalMeals; return this; }
        public Builder validityDays(Integer validityDays) { this.validityDays = validityDays; return this; }
        public Builder mealType(MealType mealType) { this.mealType = mealType; return this; }
        public Builder store(Store store) { this.store = store; return this; }
        public Builder isActive(Boolean isActive) { this.isActive = isActive; return this; }

        public SubscriptionPlan build() {
            return new SubscriptionPlan(id, name, description, price, totalMeals, validityDays, mealType, store, isActive);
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

    public Integer getTotalMeals() { return totalMeals; }
    public void setTotalMeals(Integer totalMeals) { this.totalMeals = totalMeals; }

    public Integer getValidityDays() { return validityDays; }
    public void setValidityDays(Integer validityDays) { this.validityDays = validityDays; }

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public Store getStore() { return store; }
    public void setStore(Store store) { this.store = store; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
