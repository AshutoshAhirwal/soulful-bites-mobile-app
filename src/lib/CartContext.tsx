import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import type { Product } from './api';

type CartState = {
  lines: Record<string, number>; // productId -> qty
  products: Product[]; // last-known catalog, so cart screens can render names/prices without re-fetching
  setProducts: (products: Product[]) => void;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  itemCount: number;
  subtotal: number;
};

const CartContext = createContext<CartState | null>(null);

// Cart is in-memory only for v1 — it resets on app restart. Fine for a first
// pass; if that turns out to matter, persist `lines` with AsyncStorage.
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Record<string, number>>({});
  const [products, setProducts] = useState<Product[]>([]);

  const add = useCallback((productId: string, qty: number = 1) => {
    setLines((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + qty }));
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setLines((prev) => {
      if (qty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: qty };
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  }, []);

  const clear = useCallback(() => setLines({}), []);

  const { itemCount, subtotal } = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const [id, qty] of Object.entries(lines)) {
      count += qty;
      const product = products.find((p) => p.id === id);
      if (product) total += product.price * qty;
    }
    return { itemCount: count, subtotal: total };
  }, [lines, products]);

  return (
    <CartContext.Provider value={{ lines, products, setProducts, add, setQty, remove, clear, itemCount, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart() must be used inside <CartProvider>');
  return ctx;
}
