package com.delivery.repository;

import com.delivery.entity.SubscriptionStatus;
import com.delivery.entity.UserSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserSubscriptionRepository extends JpaRepository<UserSubscription, Long> {
    List<UserSubscription> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<UserSubscription> findByUserIdAndStatus(Long userId, SubscriptionStatus status);
    Optional<UserSubscription> findTopByUserIdAndStatusOrderByCreatedAtDesc(Long userId, SubscriptionStatus status);
}
