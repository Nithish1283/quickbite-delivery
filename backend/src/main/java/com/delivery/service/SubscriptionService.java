package com.delivery.service;

import com.delivery.dto.SubscriptionRequest;
import com.delivery.entity.*;
import com.delivery.repository.SubscriptionPlanRepository;
import com.delivery.repository.UserSubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class SubscriptionService {

    private final SubscriptionPlanRepository planRepository;
    private final UserSubscriptionRepository userSubscriptionRepository;
    private final StoreService storeService;

    public SubscriptionService(SubscriptionPlanRepository planRepository,
                               UserSubscriptionRepository userSubscriptionRepository,
                               StoreService storeService) {
        this.planRepository = planRepository;
        this.userSubscriptionRepository = userSubscriptionRepository;
        this.storeService = storeService;
    }

    public List<SubscriptionPlan> getAllActivePlans() {
        return planRepository.findByIsActiveTrue();
    }

    public List<SubscriptionPlan> getPlansByStore(Long storeId) {
        return planRepository.findByStoreIdAndIsActiveTrue(storeId);
    }

    public SubscriptionPlan getPlanById(Long planId) {
        return planRepository.findById(planId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription plan not found: " + planId));
    }

    @Transactional
    public SubscriptionPlan createPlan(Long storeId, SubscriptionPlan plan, User vendor) {
        Store store = storeService.getStoreById(storeId);
        if (!store.getOwner().getId().equals(vendor.getId())) {
            throw new SecurityException("Unauthorized vendor for this store");
        }
        if (store.getStoreType() != StoreType.TIFFIN) {
            throw new IllegalArgumentException("Subscriptions can only be added to TIFFIN centers");
        }
        plan.setStore(store);
        return planRepository.save(plan);
    }

    @Transactional
    public UserSubscription subscribe(SubscriptionRequest request, User customer) {
        SubscriptionPlan plan = getPlanById(request.getPlanId());

        LocalDate startDate = LocalDate.now();
        LocalDate endDate = startDate.plusDays(plan.getValidityDays());

        UserSubscription subscription = UserSubscription.builder()
                .user(customer)
                .plan(plan)
                .remainingMeals(plan.getTotalMeals())
                .startDate(startDate)
                .endDate(endDate)
                .status(SubscriptionStatus.ACTIVE)
                .build();

        return userSubscriptionRepository.save(subscription);
    }

    @Transactional
    public List<UserSubscription> activateAllSubscriptions(User customer) {
        List<SubscriptionPlan> plans = planRepository.findByIsActiveTrue();
        List<UserSubscription> existing = userSubscriptionRepository.findByUserIdOrderByCreatedAtDesc(customer.getId());

        for (SubscriptionPlan plan : plans) {
            boolean alreadyHasActive = existing.stream()
                    .anyMatch(sub -> sub.getPlan().getId().equals(plan.getId()) && sub.getStatus() == SubscriptionStatus.ACTIVE);

            if (!alreadyHasActive) {
                UserSubscription sub = UserSubscription.builder()
                        .user(customer)
                        .plan(plan)
                        .remainingMeals(plan.getTotalMeals())
                        .startDate(LocalDate.now())
                        .endDate(LocalDate.now().plusDays(plan.getValidityDays()))
                        .status(SubscriptionStatus.ACTIVE)
                        .build();
                userSubscriptionRepository.save(sub);
            }
        }

        return userSubscriptionRepository.findByUserIdOrderByCreatedAtDesc(customer.getId());
    }

    public List<UserSubscription> getUserSubscriptions(Long customerId) {
        return userSubscriptionRepository.findByUserIdOrderByCreatedAtDesc(customerId);
    }

    public Optional<UserSubscription> getActiveSubscription(Long customerId) {
        return userSubscriptionRepository.findTopByUserIdAndStatusOrderByCreatedAtDesc(customerId, SubscriptionStatus.ACTIVE);
    }

    @Transactional
    public UserSubscription redeemDailyMeal(Long subscriptionId, User customer) {
        UserSubscription sub = userSubscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found: " + subscriptionId));

        if (!sub.getUser().getId().equals(customer.getId())) {
            throw new SecurityException("Unauthorized access to subscription");
        }

        if (sub.getStatus() != SubscriptionStatus.ACTIVE) {
            throw new IllegalStateException("Subscription is " + sub.getStatus() + ". Only active subscriptions can redeem meals.");
        }

        if (sub.getRemainingMeals() <= 0) {
            sub.setStatus(SubscriptionStatus.EXPIRED);
            return userSubscriptionRepository.save(sub);
        }

        LocalDate today = LocalDate.now();
        if (today.isAfter(sub.getEndDate())) {
            sub.setStatus(SubscriptionStatus.EXPIRED);
            userSubscriptionRepository.save(sub);
            throw new IllegalStateException("Subscription has expired on " + sub.getEndDate());
        }

        sub.setRemainingMeals(sub.getRemainingMeals() - 1);
        sub.setLastRedeemedDate(today);

        if (sub.getRemainingMeals() == 0) {
            sub.setStatus(SubscriptionStatus.EXPIRED);
        }

        return userSubscriptionRepository.save(sub);
    }

    @Transactional
    public UserSubscription togglePause(Long subscriptionId, User customer) {
        UserSubscription sub = userSubscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found: " + subscriptionId));

        if (!sub.getUser().getId().equals(customer.getId())) {
            throw new SecurityException("Unauthorized access to subscription");
        }

        LocalDate today = LocalDate.now();

        if (sub.getStatus() == SubscriptionStatus.ACTIVE) {
            sub.setStatus(SubscriptionStatus.PAUSED);
            sub.setPausedDate(today);
        } else if (sub.getStatus() == SubscriptionStatus.PAUSED) {
            // Resume: adjust end date forward by the number of days it was paused
            if (sub.getPausedDate() != null) {
                long pausedDays = ChronoUnit.DAYS.between(sub.getPausedDate(), today);
                if (pausedDays > 0) {
                    sub.setEndDate(sub.getEndDate().plusDays(pausedDays));
                }
            }
            sub.setStatus(SubscriptionStatus.ACTIVE);
            sub.setPausedDate(null);
        } else {
            throw new IllegalStateException("Cannot pause/resume an expired subscription");
        }

        return userSubscriptionRepository.save(sub);
    }
}
