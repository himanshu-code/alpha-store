"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
} from "@/components/ui";
import { formatInr } from "@/lib/format";
import { useAddToCartWithToast } from "@/components/samaan/StoreProviders";
import { useUiStore } from "@/lib/store/ui-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { StorefrontHeader } from "@/components/samaan/StorefrontHeader";
import {
  HOME_COPY,
  STORE_CATEGORIES,
  type StoreCategoryTile,
  type StoreProductItem,
} from "@/lib/i18n/home-copy";

function CategoryIcon({ icon }: { icon: StoreCategoryTile["icon"] }) {
  switch (icon) {
    case "devices":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case "kitchen":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M3 10h18v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-7Z" />
          <path d="M7 10V6a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case "apparel":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z" />
        </svg>
      );
    case "desk":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.4 1 1 1 1.8V18h6v-1.5c0-.8.4-1.4 1-1.8A7 7 0 0 0 12 2Z" />
        </svg>
      );
    case "travel":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10Z" />
          <path d="M9 6V4a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case "dining":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8Z" />
          <path d="M6 2v2M10 2v2M14 2v2" />
        </svg>
      );
  }
}

export interface StorefrontHomeProps {
  initialProducts: StoreProductItem[];
  initialCategories?: StoreCategoryTile[];
  useLiveApi?: boolean;
}

export default function StorefrontHome({
  initialProducts,
  initialCategories = STORE_CATEGORIES,
  useLiveApi = false,
}: StorefrontHomeProps) {
  const lang = useUiStore((s) => s.lang);
  const addToCart = useAddToCartWithToast();
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const [activeQuery, setActiveQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [liveProducts, setLiveProducts] = useState<StoreProductItem[] | null>(
    null,
  );
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const t = HOME_COPY[lang];

  const fetchFilteredProducts = async (category: string, query: string) => {
    if (!useLiveApi) return;

    abortControllerRef.current?.abort();
    const isDefaultView = category === "all" && query.trim().length === 0;
    if (isDefaultView) {
      setLiveProducts(null);
      setIsLoadingProducts(false);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const params = new URLSearchParams({ limit: "48" });
    if (query.trim()) params.set("q", query.trim());
    if (category !== "all") params.set("category", category);

    setIsLoadingProducts(true);
    try {
      const res = await fetch(`/api/catalog/products?${params.toString()}`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("API error");
      const data = (await res.json()) as {
        items?: Array<{
          _id: string;
          category: string;
          name: string;
          description: string;
          price: number;
          stock: number;
          mainImage?: { url?: string };
        }>;
      };
      const mapped: StoreProductItem[] = (data.items ?? []).map((p) => ({
        id: p._id,
        categoryKey: p.category,
        titleEn: p.name,
        titleHi: p.name,
        descEn: p.description,
        descHi: p.description,
        price: p.price,
        stock: p.stock,
        badgeEn: p.stock <= 0 ? "OUT OF STOCK" : undefined,
        badgeHi: p.stock <= 0 ? "स्टॉक समाप्त" : undefined,
        imageUrl: p.mainImage?.url,
      }));
      setLiveProducts(mapped);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoadingProducts(false);
      }
    }
  };

  const filteredProducts = useMemo(() => {
    const isDefaultView =
      activeCategory === "all" && activeQuery.trim().length === 0;
    if (useLiveApi && !isDefaultView && liveProducts !== null) {
      return liveProducts;
    }
    const q = activeQuery.trim().toLowerCase();
    return initialProducts.filter((item) => {
      if (activeCategory !== "all" && item.categoryKey !== activeCategory) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.titleEn} ${item.titleHi} ${item.descEn} ${item.descHi}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [useLiveApi, liveProducts, initialProducts, activeCategory, activeQuery]);

  const handleSearch = (q: string) => {
    setActiveQuery(q);
    void fetchFilteredProducts(activeCategory, q);
  };

  const handleResetFilters = () => {
    setActiveCategory("all");
    setActiveQuery("");
    void fetchFilteredProducts("all", "");
  };

  const handleSelectCategory = (key: string) => {
    const nextCategory = activeCategory === key ? "all" : key;
    setActiveCategory(nextCategory);
    void fetchFilteredProducts(nextCategory, activeQuery);
  };

  const handleToggleWishlist = (id: string) => {
    toggleWishlist(id);
  };

  const handleAddToCart = (product: StoreProductItem) => {
    addToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  const isFiltered = activeCategory !== "all" || activeQuery.trim().length > 0;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-background text-on-surface">
      <StorefrontHeader initialQuery={activeQuery} onSearch={handleSearch} />

        {/* Main Content */}
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-12">
          {/* Category Tiles Section */}
          <section aria-labelledby="categories-heading" className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-4">
              <h1 id="categories-heading" className="type-headline-md text-on-surface">
                {t.shopByCategory}
              </h1>
              <Link
                href="/products"
                className="type-label-lg text-primary hover:underline"
              >
                {t.viewAll}
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
              {initialCategories.map((cat) => {
                const isSelected = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => handleSelectCategory(cat.key)}
                    className={`h-full flex flex-col items-start justify-between gap-2 p-4 rounded-[16px] border text-left samaan-transition-state cursor-pointer ${
                      isSelected
                        ? "border-primary bg-surface-container-low"
                        : "border-outline-variant bg-surface-container-lowest hover:border-primary hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-[12px] bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                      <CategoryIcon icon={cat.icon} />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h2 className="type-title-md text-on-surface">
                        {lang === "en" ? cat.titleEn : cat.titleHi}
                      </h2>
                      <p className="type-body-sm text-on-surface-variant tabular-nums">
                        {lang === "en" ? cat.countEn : cat.countHi}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Product Grid Section */}
          <section aria-labelledby="products-heading" className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 id="products-heading" className="type-headline-md text-on-surface">
                  {t.featuredTitle}
                </h2>
                <p className="type-body-md text-on-surface-variant">{t.featuredSub}</p>
              </div>
              {isFiltered && (
                <Button variant="secondary" onClick={handleResetFilters}>
                  {t.showAll}
                </Button>
              )}
            </div>

            {isLoadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Card key={i} className="h-[340px] animate-pulse bg-surface-container-low" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="type-body-lg text-on-surface-variant">{t.noResults}</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
                {filteredProducts.map((product) => {
                  const isWishlisted = wishlistIds.includes(product.id);
                  const isJustAdded = addedId === product.id;

                  return (
                    <Card
                      key={product.id}
                      className="h-full flex flex-col justify-between gap-4 p-4 rounded-[16px] hover:border-outline samaan-transition-state"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="relative w-full aspect-square rounded-[12px] bg-surface-container-low overflow-hidden flex items-center justify-center">
                          <Link
                            href={`/products/${product.id}`}
                            className="block w-full h-full flex items-center justify-center"
                          >
                            {product.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.imageUrl}
                                alt={lang === "en" ? product.titleEn : product.titleHi}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="type-label-sm text-on-surface-variant uppercase">
                                {product.id}
                              </span>
                            )}
                          </Link>

                          {(product.badgeEn || product.badgeHi) && (
                            <Badge
                              variant="status"
                              tone="primary"
                              className="absolute top-2 left-2 rounded-[4px]"
                            >
                              {lang === "en" ? product.badgeEn : product.badgeHi}
                            </Badge>
                          )}

                          <button
                            type="button"
                            onClick={() => handleToggleWishlist(product.id)}
                            aria-label="Save to wishlist"
                            aria-pressed={isWishlisted}
                            className={`absolute top-2 right-2 inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-outline-variant samaan-transition-state cursor-pointer ${
                              isWishlisted
                                ? "text-primary"
                                : "text-on-surface-variant hover:text-primary"
                            }`}
                          >
                            <svg
                              className="h-4 w-4"
                              viewBox="0 0 24 24"
                              fill={isWishlisted ? "currentColor" : "none"}
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                          </button>
                        </div>

                        <Link
                          href={`/products/${product.id}`}
                          className="flex flex-col gap-1 pt-1 hover:text-primary samaan-transition-state"
                        >
                          <h3 className="type-title-md text-on-surface">
                            {lang === "en" ? product.titleEn : product.titleHi}
                          </h3>
                          <p className="type-body-sm text-on-surface-variant">
                            {lang === "en" ? product.descEn : product.descHi}
                          </p>
                        </Link>

                        <div className="flex items-baseline gap-2">
                          <span className="type-title-lg text-on-surface tabular-nums">
                            {formatInr(product.price)}
                          </span>
                          {product.mrp && (
                            <span className="type-body-sm text-on-surface-variant line-through tabular-nums">
                              {formatInr(product.mrp)}
                            </span>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        className="w-full"
                        onClick={() => handleAddToCart(product)}
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <circle cx="9" cy="21" r="1" />
                          <circle cx="20" cy="21" r="1" />
                          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>
                        <span>{isJustAdded ? t.addedToCart : t.addToCart}</span>
                      </Button>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-outline-variant bg-surface-container-low mt-8">
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[8px] bg-primary text-on-primary flex items-center justify-center type-label-lg">
                  S
                </div>
                <span className="type-title-lg text-on-surface">{t.brandName}</span>
              </div>
              <p className="type-body-sm text-on-surface-variant">{t.footerTagline}</p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="type-title-md text-on-surface">{t.footerShop}</h3>
              <ul className="flex flex-col gap-1 type-body-md text-on-surface-variant">
                {STORE_CATEGORIES.slice(0, 4).map((cat) => (
                  <li key={cat.key}>
                    <a
                      href="#categories-heading"
                      className="hover:text-primary samaan-transition-state"
                    >
                      {lang === "en" ? cat.titleEn : cat.titleHi}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="type-title-md text-on-surface">{t.footerHelp}</h3>
              <ul className="flex flex-col gap-1 type-body-md text-on-surface-variant">
                <li><a href="#track" className="hover:text-primary">{t.footerTrack}</a></li>
                <li><a href="#returns" className="hover:text-primary">{t.footerReturns}</a></li>
                <li><a href="#shipping" className="hover:text-primary">{t.footerShipping}</a></li>
                <li><a href="#contact" className="hover:text-primary">{t.footerContact}</a></li>
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="type-title-md text-on-surface">{t.footerPolicies}</h3>
              <ul className="flex flex-col gap-1 type-body-md text-on-surface-variant">
                <li><a href="#privacy" className="hover:text-primary">{t.footerPrivacy}</a></li>
                <li><a href="#terms" className="hover:text-primary">{t.footerTerms}</a></li>
                <li><a href="#gst" className="hover:text-primary">{t.footerGst}</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-outline-variant">
            <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <p className="type-body-sm text-on-surface-variant">{t.copyright}</p>
              <p className="type-body-sm text-on-surface-variant">{t.paymentMethods}</p>
            </div>
          </div>
        </footer>
      </div>
  );
}
