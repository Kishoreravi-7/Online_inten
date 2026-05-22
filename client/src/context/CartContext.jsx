import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('glass_lux_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [badgePop, setBadgePop] = useState(false);

  useEffect(() => {
    localStorage.setItem('glass_lux_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const triggerBadgeAnimation = () => {
    setBadgePop(true);
    setTimeout(() => setBadgePop(false), 300);
  };

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.product.id === product.id);
      
      let newItems;
      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > product.stock) {
          throw new Error(`Cannot add more items. Maximum stock available is ${product.stock}.`);
        }
        newItems = prevItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: nextQty }
            : item
        );
      } else {
        if (quantity > product.stock) {
          throw new Error(`Cannot add items. Maximum stock available is ${product.stock}.`);
        }
        newItems = [...prevItems, { product, quantity }];
      }

      triggerBadgeAnimation();
      return newItems;
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    setCartItems((prevItems) => {
      return prevItems.map((item) => {
        if (item.product.id === productId) {
          if (quantity > item.product.stock) {
            alert(`Oops! Only ${item.product.stock} units are currently available in stock.`);
            return { ...item, quantity: item.product.stock };
          }
          return { ...item, quantity };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0
  );

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        badgePop,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        cartCount,
        triggerBadgeAnimation
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
