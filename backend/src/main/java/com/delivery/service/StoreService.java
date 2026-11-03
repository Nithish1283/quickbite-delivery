package com.delivery.service;

import com.delivery.entity.Store;
import com.delivery.entity.StoreType;
import com.delivery.entity.User;
import com.delivery.repository.StoreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class StoreService {

    private final StoreRepository storeRepository;

    public StoreService(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    public List<Store> getAllStores(StoreType storeType, String query) {
        List<Store> stores;
        if (storeType != null) {
            stores = storeRepository.findByStoreType(storeType);
        } else {
            stores = storeRepository.findAll();
        }

        if (query != null && !query.trim().isEmpty()) {
            String q = query.toLowerCase().trim();
            return stores.stream()
                    .filter(s -> s.getName().toLowerCase().contains(q) ||
                                 (s.getDescription() != null && s.getDescription().toLowerCase().contains(q)) ||
                                 (s.getAddress() != null && s.getAddress().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        return stores;
    }

    public List<Store> getNearbyStores(Double lat, Double lng, Double radiusKm, StoreType storeType) {
        if (lat == null || lng == null) {
            return getAllStores(storeType, null);
        }
        double maxRadius = (radiusKm != null && radiusKm > 0) ? radiusKm : 10.0;

        List<Store> all = getAllStores(storeType, null);
        return all.stream()
                .filter(s -> s.getLatitude() != null && s.getLongitude() != null)
                .filter(s -> calculateDistanceKm(lat, lng, s.getLatitude(), s.getLongitude()) <= maxRadius)
                .sorted(Comparator.comparingDouble(s -> calculateDistanceKm(lat, lng, s.getLatitude(), s.getLongitude())))
                .collect(Collectors.toList());
    }

    public Store getStoreById(Long storeId) {
        return storeRepository.findById(storeId)
                .orElseThrow(() -> new IllegalArgumentException("Store not found with id: " + storeId));
    }

    public List<Store> getStoresByOwner(Long ownerId) {
        return storeRepository.findByOwnerId(ownerId);
    }

    @Transactional
    public Store createStore(Store store, User owner) {
        store.setOwner(owner);
        return storeRepository.save(store);
    }

    @Transactional
    public Store updateStore(Long storeId, Store updated, User owner) {
        Store store = getStoreById(storeId);
        if (!store.getOwner().getId().equals(owner.getId())) {
            throw new SecurityException("Unauthorized to update this store");
        }

        if (updated.getName() != null) store.setName(updated.getName());
        if (updated.getDescription() != null) store.setDescription(updated.getDescription());
        if (updated.getStoreType() != null) store.setStoreType(updated.getStoreType());
        if (updated.getImageUrl() != null) store.setImageUrl(updated.getImageUrl());
        if (updated.getAddress() != null) store.setAddress(updated.getAddress());
        if (updated.getLatitude() != null) store.setLatitude(updated.getLatitude());
        if (updated.getLongitude() != null) store.setLongitude(updated.getLongitude());
        if (updated.getIsOpen() != null) store.setIsOpen(updated.getIsOpen());
        if (updated.getDeliveryTimeMinutes() != null) store.setDeliveryTimeMinutes(updated.getDeliveryTimeMinutes());
        if (updated.getMinOrderAmount() != null) store.setMinOrderAmount(updated.getMinOrderAmount());

        return storeRepository.save(store);
    }

    public double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth's radius in kilometers
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
