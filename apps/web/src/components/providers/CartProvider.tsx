'use client';

import { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface CartItem {
  artworkId: string;
  artworkSlug: string;
  artworkTitle: string;
  coverImageUrl: string;
  coverImageAlt: string;
  artistName: string;
  variantId?: string;
  variantTitle?: string;
  priceDollars: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (artworkId: string, variantId?: string) => void;
  updateQuantity: (artworkId: string, variantId: string | undefined, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue>({
  items: [],
  itemCount: 0,
  subtotal: 0,
  isOpen: false,
  openCart: () => {},
  closeCart: () => {},
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
});

const CART_KEY = 'bunk24-cart';

function isSameItem(a: CartItem, b: CartItem): boolean {
  return a.artworkId === b.artworkId && a.variantId === b.variantId;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch {}
  }, []);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => isSameItem(i, item));
      if (existing) {
        return prev.map((i) =>
          isSameItem(i, item) ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, item];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((artworkId: string, variantId?: string) => {
    setItems((prev) => prev.filter((i) => !(i.artworkId === artworkId && i.variantId === variantId)));
  }, []);

  const updateQuantity = useCallback((artworkId: string, variantId: string | undefined, quantity: number) => {
    if (quantity <= 0) {
      removeItem(artworkId, variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.artworkId === artworkId && i.variantId === variantId ? { ...i, quantity } : i
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem(CART_KEY);
  }, []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.priceDollars * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, itemCount, subtotal, isOpen, openCart, closeCart, addItem, removeItem, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
