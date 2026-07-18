import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cartLineKey, type CartLineItem } from "../types";

interface CartState {
  items: CartLineItem[];
  addItem: (item: CartLineItem) => void;
  removeItem: (productId: string, selectedOptions: Record<string, string>) => void;
  setQuantity: (productId: string, selectedOptions: Record<string, string>, quantity: number) => void;
  clear: () => void;
}

/**
 * Stateless client cart per docs/API_ARCHITECTURE.md — persisted to localStorage (not a
 * server-side cart in v1), re-priced/stock-checked via POST /cart/validate before
 * checkout every time so nothing here is ever trusted as authoritative.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const key = cartLineKey(item);
        const existing = get().items.find((i) => cartLineKey(i) === key);

        if (existing) {
          set({
            items: get().items.map((i) => (cartLineKey(i) === key ? { ...i, quantity: i.quantity + item.quantity } : i)),
          });
        } else {
          set({ items: [...get().items, item] });
        }
      },

      removeItem: (productId, selectedOptions) => {
        const key = cartLineKey({ productId, selectedOptions });
        set({ items: get().items.filter((i) => cartLineKey(i) !== key) });
      },

      setQuantity: (productId, selectedOptions, quantity) => {
        const key = cartLineKey({ productId, selectedOptions });
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => cartLineKey(i) !== key) });
          return;
        }
        set({ items: get().items.map((i) => (cartLineKey(i) === key ? { ...i, quantity } : i)) });
      },

      clear: () => set({ items: [] }),
    }),
    { name: "atelier-noir-cart" }
  )
);

export function useCartCount(): number {
  return useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
}
