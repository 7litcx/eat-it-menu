import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const CART_STORAGE_KEY = 'restaurant_menu_cart';
const TABLE_STORAGE_KEY = 'restaurant_menu_table';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [tableNumber, setTableNumber] = useState(() => {
    return localStorage.getItem(TABLE_STORAGE_KEY) || '';
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [items]);

  useEffect(() => {
    localStorage.setItem(TABLE_STORAGE_KEY, tableNumber);
  }, [tableNumber]);

  /**
   * Adds an item to the cart or increments if identical options exist.
   * item structure: { product, quantity, selectedOptions: [{ id, name, additional_price }], notes }
   */
  const addItem = (newItem) => {
    setItems((prev) => {
      // Create a unique key for grouping identical items with exact same options & notes
      const optionsKey = (newItem.selectedOptions || [])
        .map((opt) => opt.id)
        .sort()
        .join('-');
      const itemKey = `${newItem.product.id}_${optionsKey}_${newItem.notes || ''}`;

      const existingIndex = prev.findIndex((i) => i.itemKey === itemKey);

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + newItem.quantity,
        };
        return updated;
      }

      return [...prev, { ...newItem, itemKey }];
    });
  };

  const updateQuantity = (itemKey, quantity) => {
    if (quantity <= 0) {
      removeItem(itemKey);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.itemKey === itemKey ? { ...item, quantity } : item))
    );
  };

  const removeItem = (itemKey) => {
    setItems((prev) => prev.filter((item) => item.itemKey !== itemKey));
  };

  const clearCart = () => {
    setItems([]);
  };

  // Calculate totals
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce((sum, item) => {
    const basePrice = Number(item.product.price) || 0;
    const optionsPrice = (item.selectedOptions || []).reduce(
      (optSum, opt) => optSum + (Number(opt.additional_price) || 0),
      0
    );
    const unitTotal = basePrice + optionsPrice;
    return sum + unitTotal * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        tableNumber,
        setTableNumber,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalQuantity,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
