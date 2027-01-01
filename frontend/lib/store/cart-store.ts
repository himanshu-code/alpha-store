import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import type { StoreProductItem } from "@/lib/i18n/home-copy";

export interface CartEntry {
  product: StoreProductItem;
  qty: number;
}

interface CartState {
  items: CartEntry[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (product: StoreProductItem, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
    devtools(
      persist(
        (set) => ({
          items: [],
          hasHydrated: false,
          setHasHydrated: (hasHydrated) =>
            set({ hasHydrated }, false, "cart/setHasHydrated"),
          addItem: (product, qty = 1) =>
            set(
              (state) => {
                const existing = state.items.find(
                  (e) => e.product.id === product.id,
                );
                if (existing) {
                  return {
                    items: state.items.map((e) =>
                      e.product.id === product.id ? { ...e, qty: e.qty + qty } : e,
                    ),
                  };
                }
                return { items: [...state.items, { product, qty }] };
              },
              false,
              "cart/addItem",
            ),
          updateQty: (productId, qty) =>
            set(
              (state) => {
                if (qty <= 0) {
                  return {
                    items: state.items.filter((e) => e.product.id !== productId),
                  };
                }
                return {
                  items: state.items.map((e) =>
                    e.product.id === productId ? { ...e, qty } : e,
                  ),
                };
              },
              false,
              "cart/updateQty",
            ),
          removeItem: (productId) =>
            set(
              (state) => ({
                items: state.items.filter((e) => e.product.id !== productId),
              }),
              false,
              "cart/removeItem",
            ),
          clearCart: () => set({ items: [] }, false, "cart/clearCart"),
        }),
        {
          name: "samaan_cart_v1",
          skipHydration: true,
          partialize: (state) => ({ items: state.items }),
          onRehydrateStorage: () => (state) => {
            state?.setHasHydrated(true);
          },
        },
      ),
      {
        name: "samaan/cart",
        enabled: process.env.NODE_ENV === "development",
      },
    ),
  );

export const selectCartCount = (state: CartState): number =>
  state.items.reduce((sum, entry) => sum + entry.qty, 0);

export const selectCartSubtotal = (state: CartState): number =>
  state.items.reduce((sum, entry) => sum + entry.product.price * entry.qty, 0);
