'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';

const StoreContext = createContext(null);

export const ACCENT_COLORS = [
  { name: 'Electric Blue', rgb: '37 99 235', hex: '#2563eb' },
  { name: 'Purple', rgb: '147 51 234', hex: '#9333ea' },
  { name: 'Emerald', rgb: '16 185 129', hex: '#10b981' },
  { name: 'Crimson', rgb: '225 29 72', hex: '#e11d48' },
  { name: 'Amber', rgb: '245 158 11', hex: '#f59e0b' },
  { name: 'Cyan', rgb: '6 182 212', hex: '#06b6d4' }
];

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://nexora-store-keuc.onrender.com';

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState('dark');
  const [accent, setAccent] = useState(ACCENT_COLORS[0]);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [cart, setCart] = useState([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('nexora_theme') || 'dark';
    const savedAccentName = localStorage.getItem('nexora_accent') || 'Electric Blue';
    const savedToken = localStorage.getItem('nexora_token');
    const savedUser = localStorage.getItem('nexora_user');
    const savedCart = localStorage.getItem('nexora_cart');

    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');

    const foundAccent = ACCENT_COLORS.find((c) => c.name === savedAccentName) || ACCENT_COLORS[0];
    setAccent(foundAccent);
    document.documentElement.style.setProperty('--accent-rgb', foundAccent.rgb);

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('nexora_theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  const changeAccent = (colorObj) => {
    setAccent(colorObj);
    localStorage.setItem('nexora_accent', colorObj.name);
    document.documentElement.style.setProperty('--accent-rgb', colorObj.rgb);
  };

  const loginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('nexora_token', newToken);
    localStorage.setItem('nexora_user', JSON.stringify(newUser));
    setAuthModalOpen(false);

    if (pendingProduct) {
      addToCartInternal(pendingProduct);
      setPendingProduct(null);
      setCartOpen(true);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('nexora_token');
    localStorage.removeItem('nexora_user');
  };

  const addToCartInternal = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      const updated = existing
        ? prev.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
        : [...prev, { ...product, quantity: 1 }];
      localStorage.setItem('nexora_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const handleAddToCart = (product) => {
    if (!user || !token) {
      setPendingProduct(product);
      setAuthModalOpen(true);
      return;
    }
    addToCartInternal(product);
    setCartOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) => {
      const updated = prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0);
      localStorage.setItem('nexora_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('nexora_cart');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        theme,
        toggleTheme,
        accent,
        changeAccent,
        user,
        token,
        loginSuccess,
        logout,
        cart,
        cartCount,
        cartTotal,
        handleAddToCart,
        updateQuantity,
        clearCart,
        authModalOpen,
        setAuthModalOpen,
        cartOpen,
        setCartOpen
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
