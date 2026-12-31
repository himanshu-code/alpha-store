"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Button,
  Modal,
  ModalClose,
  ModalDrawerContent,
  ModalTitle,
  Toast,
  ToastAction,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui";
import { HOME_COPY, type StoreLang, type StoreProductItem } from "@/lib/i18n/home-copy";

export interface CartEntry {
  product: StoreProductItem;
  qty: number;
}

interface CartContextValue {
  lang: StoreLang;
  setLang: (lang: StoreLang) => void;
  cartItems: CartEntry[];
  totalCartCount: number;
  subtotal: number;
  wishlistIds: string[];
  addToCart: (product: StoreProductItem, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "samaan_cart_v1";
const WISHLIST_STORAGE_KEY = "samaan_wishlist_v1";

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<StoreLang>("en");
  const [cartItems, setCartItems] = useState<CartEntry[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) {
          setCartItems(JSON.parse(savedCart) as CartEntry[]);
        }
        const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (savedWishlist) {
          setWishlistIds(JSON.parse(savedWishlist) as string[]);
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = HOME_COPY[lang];

  const addToCart = (product: StoreProductItem, qty = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((e) => e.product.id === product.id);
      if (existing) {
        return prev.map((e) =>
          e.product.id === product.id ? { ...e, qty: e.qty + qty } : e,
        );
      }
      return [...prev, { product, qty }];
    });

    const title = lang === "en" ? product.titleEn : product.titleHi;
    setToastMessage(`${title} ${t.addedToastSuffix}`);
    setToastOpen(false);
    requestAnimationFrame(() => setToastOpen(true));
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((e) => e.product.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((e) => (e.product.id === productId ? { ...e, qty } : e)),
    );
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((e) => e.product.id !== productId));
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.qty, 0),
    [cartItems],
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, entry) => sum + entry.product.price * entry.qty,
        0,
      ),
    [cartItems],
  );

  return (
    <CartContext.Provider
      value={{
        lang,
        setLang,
        cartItems,
        totalCartCount,
        subtotal,
        wishlistIds,
        addToCart,
        updateQty,
        removeFromCart,
        toggleWishlist,
        drawerOpen,
        setDrawerOpen,
      }}
    >
      <ToastProvider swipeDirection="right" duration={3000}>
        {children}

        <Modal open={drawerOpen} onOpenChange={setDrawerOpen}>
          <ModalDrawerContent>
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <ModalTitle>{t.cartTitle}</ModalTitle>
              <ModalClose asChild>
                <Button variant="icon" aria-label="Close cart">
                  ✕
                </Button>
              </ModalClose>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {cartItems.length === 0 ? (
                <p className="type-body-md text-on-surface-variant">{t.emptyCart}</p>
              ) : (
                cartItems.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-outline-variant bg-surface-container-low p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="type-label-lg text-on-surface">
                        {lang === "en" ? product.titleEn : product.titleHi}
                      </p>
                      <p className="type-body-sm text-on-surface-variant tabular-nums">
                        {formatInr(product.price)} × {qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, qty - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, qty + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-outline-variant pt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="type-body-md text-on-surface-variant">{t.subtotal}</span>
                <span className="type-title-lg text-on-surface tabular-nums">
                  {formatInr(subtotal)}
                </span>
              </div>
              <ModalClose asChild>
                <Button asChild variant="primary" className="w-full">
                  <Link href="/cart">{t.checkout}</Link>
                </Button>
              </ModalClose>
            </div>
          </ModalDrawerContent>
        </Modal>

        <Toast open={toastOpen} onOpenChange={setToastOpen}>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-on-success type-label-md">
            ✓
          </span>
          <ToastTitle>{toastMessage}</ToastTitle>
          <ToastAction altText={t.viewCart} onClick={() => setDrawerOpen(true)}>
            {t.viewCart}
          </ToastAction>
        </Toast>
        <ToastViewport />
      </ToastProvider>
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
