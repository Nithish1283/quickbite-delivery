import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cartStore, setCartStore] = useState(() => {
    try {
      const saved = localStorage.getItem('cart_store');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('cart_items', JSON.stringify(cartItems));
    localStorage.setItem('cart_store', JSON.stringify(cartStore));
  }, [cartItems, cartStore]);

  const addToCart = (item, store) => {
    // If adding from a different store, reset cart with new store's item
    if (cartStore && store && cartStore.id !== store.id && cartItems.length > 0) {
      const confirmChange = window.confirm(
        `Your cart contains items from "${cartStore.name}". Would you like to clear your cart and start a new order from "${store.name}"?`
      );
      if (!confirmChange) return false;
      setCartItems([{ ...item, quantity: 1, storeId: store.id }]);
      setCartStore(store);
      setIsCartOpen(true);
      return true;
    }

    if (!cartStore && store) {
      setCartStore(store);
    }

    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1, storeId: store ? store.id : (cartStore?.id || 1) }];
    });
    setIsCartOpen(true);
    return true;
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => {
      const updated = prev.filter((i) => i.id !== itemId);
      if (updated.length === 0) {
        setCartStore(null);
      }
      return updated;
    });
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setCartStore(null);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cartItems.length > 0 ? 30 : 0;
  const tax = cartItems.length > 0 ? Math.round(subtotal * 0.05 * 100) / 100 : 0;
  const total = subtotal + deliveryFee + tax;
  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartStore,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        subtotal,
        deliveryFee,
        tax,
        total,
        totalItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
