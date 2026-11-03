package com.delivery.service;

import com.delivery.entity.Item;
import com.delivery.entity.Store;
import com.delivery.entity.User;
import com.delivery.repository.ItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final StoreService storeService;

    public ItemService(ItemRepository itemRepository, StoreService storeService) {
        this.itemRepository = itemRepository;
        this.storeService = storeService;
    }

    public List<Item> getItemsByStore(Long storeId) {
        return itemRepository.findByStoreId(storeId);
    }

    public Item getItemById(Long itemId) {
        return itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item not found with id: " + itemId));
    }

    @Transactional
    public Item createItem(Long storeId, Item item, User vendor) {
        Store store = storeService.getStoreById(storeId);
        if (!store.getOwner().getId().equals(vendor.getId())) {
            throw new SecurityException("Unauthorized to add items to this store");
        }
        item.setStore(store);
        return itemRepository.save(item);
    }

    @Transactional
    public Item updateItem(Long itemId, Item updated, User vendor) {
        Item item = getItemById(itemId);
        if (!item.getStore().getOwner().getId().equals(vendor.getId())) {
            throw new SecurityException("Unauthorized to modify this item");
        }

        if (updated.getName() != null) item.setName(updated.getName());
        if (updated.getDescription() != null) item.setDescription(updated.getDescription());
        if (updated.getPrice() != null) item.setPrice(updated.getPrice());
        if (updated.getCategory() != null) item.setCategory(updated.getCategory());
        if (updated.getImageUrl() != null) item.setImageUrl(updated.getImageUrl());
        if (updated.getStockQuantity() != null) item.setStockQuantity(updated.getStockQuantity());
        if (updated.getIsAvailable() != null) item.setIsAvailable(updated.getIsAvailable());
        if (updated.getIsVeg() != null) item.setIsVeg(updated.getIsVeg());

        return itemRepository.save(item);
    }

    @Transactional
    public Item toggleAvailability(Long itemId, User vendor) {
        Item item = getItemById(itemId);
        if (!item.getStore().getOwner().getId().equals(vendor.getId())) {
            throw new SecurityException("Unauthorized to modify this item");
        }
        item.setIsAvailable(!Boolean.TRUE.equals(item.getIsAvailable()));
        return itemRepository.save(item);
    }

    @Transactional
    public Item updateStock(Long itemId, Integer newStock, User vendor) {
        Item item = getItemById(itemId);
        if (!item.getStore().getOwner().getId().equals(vendor.getId())) {
            throw new SecurityException("Unauthorized to modify this item");
        }
        item.setStockQuantity(newStock);
        if (newStock <= 0) {
            item.setIsAvailable(false);
        }
        return itemRepository.save(item);
    }

    @Transactional
    public void deleteItem(Long itemId, User vendor) {
        Item item = getItemById(itemId);
        if (!item.getStore().getOwner().getId().equals(vendor.getId())) {
            throw new SecurityException("Unauthorized to delete this item");
        }
        itemRepository.delete(item);
    }
}
