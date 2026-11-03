package com.delivery.repository;

import com.delivery.entity.SubscriptionPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubscriptionPlanRepository extends JpaRepository<SubscriptionPlan, Long> {
    List<SubscriptionPlan> findByStoreId(Long storeId);
    List<SubscriptionPlan> findByIsActiveTrue();
    List<SubscriptionPlan> findByStoreIdAndIsActiveTrue(Long storeId);
}
