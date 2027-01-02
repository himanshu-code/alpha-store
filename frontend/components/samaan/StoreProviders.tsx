"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  Toast,
  ToastAction,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui";
import { useCartStore } from "@/lib/store/cart-store";
import { useUiStore } from "@/lib/store/ui-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { HOME_COPY, type StoreProductItem } from "@/lib/i18n/home-copy";
import { ShoppingAssistant } from "./ShoppingAssistant";

export function useAddToCartWithToast() {
  const addItem = useCartStore((s) => s.addItem);
  const lang = useUiStore((s) => s.lang);
  const showToast = useUiStore((s) => s.showToast);

  return (product: StoreProductItem, qty = 1) => {
    addItem(product, qty);
    const title = lang === "en" ? product.titleEn : product.titleHi;
    showToast(`${title} ${HOME_COPY[lang].addedToastSuffix}`);
  };
}

export function StoreProviders({ children }: { children: React.ReactNode }) {
  const lang = useUiStore((s) => s.lang);
  const toastOpen = useUiStore((s) => s.toastOpen);
  const toastMessage = useUiStore((s) => s.toastMessage);
  const setToastOpen = useUiStore((s) => s.setToastOpen);

  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useWishlistStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = HOME_COPY[lang];

  return (
    <ToastProvider swipeDirection="right" duration={3000}>
      {children}

      <ShoppingAssistant />

      <Toast open={toastOpen} onOpenChange={setToastOpen}>
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-on-success type-label-md">
          ✓
        </span>
        <ToastTitle>{toastMessage}</ToastTitle>
        <ToastAction altText={t.viewCart} asChild>
          <Link href="/cart">{t.viewCart}</Link>
        </ToastAction>
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}
