package com.delivery.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_subscriptions")
public class UserSubscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"password"})
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "plan_id", nullable = false)
    private SubscriptionPlan plan;

    @Column(nullable = false)
    private Integer remainingMeals;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SubscriptionStatus status;

    private LocalDate pausedDate;

    private LocalDate lastRedeemedDate;

    private LocalDateTime createdAt;

    public UserSubscription() {}

    public UserSubscription(Long id, User user, SubscriptionPlan plan, Integer remainingMeals, LocalDate startDate, LocalDate endDate, SubscriptionStatus status, LocalDate pausedDate, LocalDate lastRedeemedDate, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.plan = plan;
        this.remainingMeals = remainingMeals;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status != null ? status : SubscriptionStatus.ACTIVE;
        this.pausedDate = pausedDate;
        this.lastRedeemedDate = lastRedeemedDate;
        this.createdAt = createdAt;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (status == null) status = SubscriptionStatus.ACTIVE;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private User user;
        private SubscriptionPlan plan;
        private Integer remainingMeals;
        private LocalDate startDate;
        private LocalDate endDate;
        private SubscriptionStatus status = SubscriptionStatus.ACTIVE;
        private LocalDate pausedDate;
        private LocalDate lastRedeemedDate;
        private LocalDateTime createdAt;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder user(User user) { this.user = user; return this; }
        public Builder plan(SubscriptionPlan plan) { this.plan = plan; return this; }
        public Builder remainingMeals(Integer remainingMeals) { this.remainingMeals = remainingMeals; return this; }
        public Builder startDate(LocalDate startDate) { this.startDate = startDate; return this; }
        public Builder endDate(LocalDate endDate) { this.endDate = endDate; return this; }
        public Builder status(SubscriptionStatus status) { this.status = status; return this; }
        public Builder pausedDate(LocalDate pausedDate) { this.pausedDate = pausedDate; return this; }
        public Builder lastRedeemedDate(LocalDate lastRedeemedDate) { this.lastRedeemedDate = lastRedeemedDate; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public UserSubscription build() {
            return new UserSubscription(id, user, plan, remainingMeals, startDate, endDate, status, pausedDate, lastRedeemedDate, createdAt);
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public SubscriptionPlan getPlan() { return plan; }
    public void setPlan(SubscriptionPlan plan) { this.plan = plan; }

    public Integer getRemainingMeals() { return remainingMeals; }
    public void setRemainingMeals(Integer remainingMeals) { this.remainingMeals = remainingMeals; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public SubscriptionStatus getStatus() { return status; }
    public void setStatus(SubscriptionStatus status) { this.status = status; }

    public LocalDate getPausedDate() { return pausedDate; }
    public void setPausedDate(LocalDate pausedDate) { this.pausedDate = pausedDate; }

    public LocalDate getLastRedeemedDate() { return lastRedeemedDate; }
    public void setLastRedeemedDate(LocalDate lastRedeemedDate) { this.lastRedeemedDate = lastRedeemedDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
