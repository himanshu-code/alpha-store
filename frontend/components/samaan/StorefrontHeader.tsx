"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Badge, Button } from "@/components/ui";
import { selectCartCount, useCartStore } from "@/lib/store/cart-store";
import { useUiStore } from "@/lib/store/ui-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { HOME_COPY } from "@/lib/i18n/home-copy";

export interface StorefrontHeaderProps {
  initialQuery?: string;
  onSearch?: (query: string) => void;
}

export function StorefrontHeader({
  initialQuery = "",
  onSearch,
}: StorefrontHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const lang = useUiStore((s) => s.lang);
  const setLang = useUiStore((s) => s.setLang);
  const totalCartCount = useCartStore(selectCartCount);
  const wishlistCount = useWishlistStore((s) => s.ids.length);
  const [searchInput, setSearchInput] = useState(initialQuery);

  const t = HOME_COPY[lang];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  };

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <div className="w-10 h-10 rounded-[12px] bg-primary text-on-primary flex items-center justify-center">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 9l1-5h16l1 5" />
              <path d="M4 9v11h16V9" />
              <path d="M9 20v-6h6v6" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="type-title-lg text-on-surface leading-none">
              {t.brandName}
            </span>
            <span className="type-body-sm text-on-surface-variant">
              {t.brandTag}
            </span>
          </div>
        </Link>

        <form
          role="search"
          onSubmit={handleSubmit}
          className="order-3 lg:order-2 flex items-center w-full lg:w-auto lg:flex-1 max-w-xl min-h-[44px] rounded-[16px] border border-outline-variant bg-surface-container-low px-4 focus-within:border-primary focus-within:bg-surface samaan-transition-state"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (e.target.value === "" && onSearch) onSearch("");
            }}
            aria-label={t.searchPlaceholder}
            placeholder={t.searchPlaceholder}
            className="flex-1 bg-transparent border-0 p-0 type-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-primary hover:bg-primary-container samaan-transition-state cursor-pointer"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>
        </form>

        <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-[12px] border border-outline-variant bg-surface-container-low"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`min-h-[32px] px-2 rounded-[8px] type-label-md samaan-transition-state cursor-pointer ${
                lang === "en"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              aria-pressed={lang === "hi"}
              className={`min-h-[32px] px-2 rounded-[8px] type-label-md samaan-transition-state cursor-pointer ${
                lang === "hi"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              हिं
            </button>
          </div>

          <button
            type="button"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low samaan-transition-state cursor-pointer"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <Badge
              variant="numeric"
              className="absolute -top-1 -right-1 bg-primary-container text-on-primary-container"
            >
              {wishlistCount}
            </Badge>
          </button>

          <Link
            href="/cart"
            aria-label={`Shopping cart (${totalCartCount} items)`}
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full border samaan-transition-state ${
              pathname === "/cart"
                ? "border-primary bg-primary-container text-on-primary-container"
                : "border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low"
            }`}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <Badge variant="numeric" className="absolute -top-1 -right-1">
              {totalCartCount}
            </Badge>
          </Link>

          <Button asChild variant="secondary" className="rounded-full">
            <Link href="/account">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>{t.account}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
