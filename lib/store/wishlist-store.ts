import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

interface WishlistState {
  ids: string[];
  toggleWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  devtools(
    persist(
      (set) => ({
        ids: [],
        toggleWishlist: (productId) =>
          set(
            (state) => ({
              ids: state.ids.includes(productId)
                ? state.ids.filter((id) => id !== productId)
                : [...state.ids, productId],
            }),
            false,
            "wishlist/toggleWishlist",
          ),
        clearWishlist: () => set({ ids: [] }, false, "wishlist/clearWishlist"),
      }),
      {
        name: "samaan_wishlist_v1",
        skipHydration: true,
      },
    ),
    {
      name: "samaan/wishlist",
      enabled: process.env.NODE_ENV === "development",
    },
  ),
);
