package com.delivery.repository;

import com.delivery.entity.CourierLocationHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourierLocationHistoryRepository extends JpaRepository<CourierLocationHistory, Long> {
    List<CourierLocationHistory> findByOrderIdOrderByRecordedAtAsc(Long orderId);
}
