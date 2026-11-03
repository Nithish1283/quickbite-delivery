package com.delivery.repository;

import com.delivery.entity.Store;
import com.delivery.entity.StoreType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StoreRepository extends JpaRepository<Store, Long> {
    List<Store> findByStoreType(StoreType storeType);
    List<Store> findByOwnerId(Long ownerId);
    List<Store> findByIsOpenTrue();
    List<Store> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String description);

    @Query("SELECT s FROM Store s WHERE " +
           "(6371 * acos(cos(radians(:latitude)) * cos(radians(s.latitude)) * " +
           "cos(radians(s.longitude) - radians(:longitude)) + " +
           "sin(radians(:latitude)) * sin(radians(s.latitude)))) <= :radiusKm")
    List<Store> findNearbyStores(@Param("latitude") Double latitude, 
                                 @Param("longitude") Double longitude, 
                                 @Param("radiusKm") Double radiusKm);
}
