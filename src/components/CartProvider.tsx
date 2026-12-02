"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";

type Cart = {
  products: Product[];
  qty: Record<string, number>;
  setQty: (id: string, n: number) => void;
  clear: () => void;
  itemCount: number;
  subtotal: number;
  addonsUnlocked: boolean;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const [qty, setQtyState] = useState<Record<string, number>>({});

  function setQty(id: string, n: number) {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const clamped = Math.max(0, Math.min(n, p.stock));
    setQtyState((prev) => {
      const next = { ...prev, [id]: clamped };
      if (clamped === 0) delete next[id];
      // Add-ons only stay if a refill or a brand-new container with water is in the order
      const unlocked = products.some((x) => x.unlocks_addons && (next[x.id] ?? 0) > 0);
      if (!unlocked) for (const x of products) if (x.category === "addon") delete next[x.id];
      return next;
    });
  }

  function clear() {
    setQtyState({});
  }

  const addonsUnlocked = products.some((p) => p.unlocks_addons && (qty[p.id] ?? 0) > 0);
  const itemCount = Object.values(qty).reduce((a, b) => a + b, 0);
  const subtotal = products.reduce((sum, p) => sum + p.price * (qty[p.id] ?? 0), 0);

  return (
    <CartContext.Provider value={{ products, qty, setQty, clear, itemCount, subtotal, addonsUnlocked }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}