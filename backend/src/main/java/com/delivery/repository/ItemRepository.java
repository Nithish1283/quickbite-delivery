package com.delivery.repository;

import com.delivery.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByStoreId(Long storeId);
    List<Item> findByStoreIdAndCategory(Long storeId, String category);
    List<Item> findByStoreIdAndIsAvailableTrue(Long storeId);
}
