"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  RadioGroup,
  RadioItem,
  Switch,
} from "@/components/ui";
import { formatInr } from "@/lib/format";
import { useAddToCartWithToast } from "@/components/samaan/StoreProviders";
import { useUiStore } from "@/lib/store/ui-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { StorefrontHeader } from "@/components/samaan/StorefrontHeader";
import type { CatalogQuery, Category, Product } from "@/lib/api/schemas/catalog";
import type { StoreProductItem } from "@/lib/i18n/home-copy";

export interface ProductListingClientProps {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
  categories: Category[];
  query: CatalogQuery;
}

const LISTING_COPY = {
  en: {
    filters: "Filters",
    clearAll: "Clear all",
    category: "Category",
    allCategories: "All categories",
    priceRange: "Price range",
    allPrices: "All prices",
    under1000: "Under ₹1,000",
    mid1000to2500: "₹1,000 – ₹2,500",
    above2500: "Above ₹2,500",
    inStockOnly: "In stock only",
    allProducts: "All merchandise",
    showing: (shown: number, total: number) =>
      `Showing ${shown} of ${total} products`,
    sortLabel: "Sort:",
    sortOptions: {
      relevance: "Featured",
      "price-asc": "Price: Low to High",
      "price-desc": "Price: High to Low",
      newest: "Newest Arrivals",
    },
    addToCart: "Add to cart",
    outOfStock: "Out of stock",
    noResults: "No products match your selected filters.",
    prev: "Previous",
    next: "Next",
    pageOf: (p: number, tp: number) => `Page ${p} of ${tp}`,
  },
  hi: {
    filters: "फ़िल्टर",
    clearAll: "सभी साफ़ करें",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    priceRange: "कीमत सीमा",
    allPrices: "सभी कीमतें",
    under1000: "₹1,000 से कम",
    mid1000to2500: "₹1,000 – ₹2,500",
    above2500: "₹2,500 से अधिक",
    inStockOnly: "केवल स्टॉक में",
    allProducts: "सभी उत्पाद",
    showing: (shown: number, total: number) =>
      `${total} में से ${shown} उत्पाद दिखाए जा रहे हैं`,
    sortLabel: "क्रम:",
    sortOptions: {
      relevance: "प्रमुख",
      "price-asc": "कीमत: कम से अधिक",
      "price-desc": "कीमत: अधिक से कम",
      newest: "नवीनतम",
    },
    addToCart: "कार्ट में जोड़ें",
    outOfStock: "स्टॉक समाप्त",
    noResults: "चयनित फ़िल्टर से कोई उत्पाद नहीं मिला।",
    prev: "पिछला",
    next: "अगला",
    pageOf: (p: number, tp: number) => `पृष्ठ ${p} / ${tp}`,
  },
} as const;

function toStoreItem(p: Product): StoreProductItem {
  return {
    id: p._id,
    categoryKey: p.category,
    titleEn: p.name,
    titleHi: p.name,
    descEn: p.description,
    descHi: p.description,
    price: p.price,
    stock: p.stock,
    imageUrl: p.mainImage?.url,
  };
}

function getPriceRangeKey(min?: number, max?: number): string {
  if (min === undefined && max === 1000) return "under-1000";
  if (min === 1000 && max === 2500) return "1000-2500";
  if (min === 2500 && max === undefined) return "above-2500";
  return "all";
}

export default function ProductListingClient({
  items,
  total,
  page,
  totalPages,
  categories,
  query,
}: ProductListingClientProps) {
  const router = useRouter();
  const lang = useUiStore((s) => s.lang);
  const addToCart = useAddToCartWithToast();
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const t = LISTING_COPY[lang];

  const updateUrl = (patch: Partial<CatalogQuery>) => {
    const next: CatalogQuery = {
      ...query,
      ...patch,
      page: patch.page ?? 1,
    };
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.category) params.set("category", next.category);
    if (next.minPrice !== undefined) params.set("minPrice", String(next.minPrice));
    if (next.maxPrice !== undefined) params.set("maxPrice", String(next.maxPrice));
    if (next.inStock) params.set("inStock", "true");
    if (next.sort && next.sort !== "relevance") params.set("sort", next.sort);
    if (next.page > 1) params.set("page", String(next.page));

    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const priceKey = getPriceRangeKey(query.minPrice, query.maxPrice);

  const handlePriceChange = (val: string) => {
    if (val === "under-1000") {
      updateUrl({ minPrice: undefined, maxPrice: 1000 });
    } else if (val === "1000-2500") {
      updateUrl({ minPrice: 1000, maxPrice: 2500 });
    } else if (val === "above-2500") {
      updateUrl({ minPrice: 2500, maxPrice: undefined });
    } else {
      updateUrl({ minPrice: undefined, maxPrice: undefined });
    }
  };

  const selectedCategoryName = query.category
    ? categories.find((c) => c._id === query.category)?.name ?? query.category
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <StorefrontHeader
        initialQuery={query.q ?? ""}
        onSearch={(q) => updateUrl({ q: q || undefined })}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Filter Sidebar */}
          <aside
            aria-label={t.filters}
            className="lg:col-span-3 flex flex-col gap-6 p-6 rounded-[12px] border border-outline-variant bg-surface-container-lowest"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant">
              <h2 className="type-title-lg text-on-surface">{t.filters}</h2>
              <button
                type="button"
                onClick={() => router.push("/products")}
                className="type-label-md text-primary hover:underline cursor-pointer"
              >
                {t.clearAll}
              </button>
            </div>

            {/* Category Selector */}
            <div className="flex flex-col gap-2">
              <h3 className="type-title-md text-on-surface">{t.category}</h3>
              <div className="flex flex-col gap-1 max-h-60 overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => updateUrl({ category: undefined })}
                  className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-left type-body-md samaan-transition-state cursor-pointer ${
                    !query.category
                      ? "bg-primary-container font-semibold text-on-primary-container"
                      : "text-on-surface hover:bg-surface-container-low"
                  }`}
                >
                  {t.allCategories}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() =>
                      updateUrl({
                        category: query.category === cat._id ? undefined : cat._id,
                      })
                    }
                    className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-left type-body-md samaan-transition-state cursor-pointer ${
                      query.category === cat._id
                        ? "bg-primary-container font-semibold text-on-primary-container"
                        : "text-on-surface hover:bg-surface-container-low"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <fieldset className="flex flex-col gap-2 pt-4 border-t border-outline-variant">
              <legend className="type-title-md text-on-surface mb-2">
                {t.priceRange}
              </legend>
              <RadioGroup value={priceKey} onValueChange={handlePriceChange}>
                <RadioItem value="all" label={t.allPrices} />
                <RadioItem value="under-1000" label={t.under1000} />
                <RadioItem value="1000-2500" label={t.mid1000to2500} />
                <RadioItem value="above-2500" label={t.above2500} />
              </RadioGroup>
            </fieldset>

            {/* In Stock Toggle */}
            <div className="pt-4 border-t border-outline-variant">
              <Switch
                label={t.inStockOnly}
                checked={Boolean(query.inStock)}
                onCheckedChange={(checked) =>
                  updateUrl({ inStock: checked ? true : undefined })
                }
              />
            </div>
          </aside>

          {/* Catalog Area */}
          <section className="lg:col-span-9 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="type-headline-md text-on-surface">{t.allProducts}</h1>
                <p className="type-body-md text-on-surface-variant tabular-nums">
                  {t.showing(items.length, total)}
                </p>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary">
                    <span className="text-on-surface-variant">{t.sortLabel}</span>
                    <span>{t.sortOptions[query.sort]}</span>
                    <span aria-hidden="true">▾</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {(
                    ["relevance", "price-asc", "price-desc", "newest"] as const
                  ).map((sortKey) => (
                    <DropdownMenuItem
                      key={sortKey}
                      active={query.sort === sortKey}
                      onSelect={() => updateUrl({ sort: sortKey })}
                    >
                      {t.sortOptions[sortKey]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Active Filter Chips */}
            {(query.q || selectedCategoryName || priceKey !== "all" || query.inStock) && (
              <div className="flex flex-wrap items-center gap-2">
                {query.q && (
                  <span className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full bg-primary-container text-on-primary-container type-label-md">
                    <span>&ldquo;{query.q}&rdquo;</span>
                    <button
                      type="button"
                      onClick={() => updateUrl({ q: undefined })}
                      aria-label="Remove search filter"
                      className="hover:opacity-75 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {selectedCategoryName && (
                  <span className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full bg-primary-container text-on-primary-container type-label-md">
                    <span>{selectedCategoryName}</span>
                    <button
                      type="button"
                      onClick={() => updateUrl({ category: undefined })}
                      aria-label="Remove category filter"
                      className="hover:opacity-75 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {priceKey !== "all" && (
                  <span className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full bg-primary-container text-on-primary-container type-label-md">
                    <span>
                      {priceKey === "under-1000"
                        ? t.under1000
                        : priceKey === "1000-2500"
                          ? t.mid1000to2500
                          : t.above2500}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateUrl({ minPrice: undefined, maxPrice: undefined })
                      }
                      aria-label="Remove price filter"
                      className="hover:opacity-75 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {query.inStock && (
                  <span className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full bg-primary-container text-on-primary-container type-label-md">
                    <span>{t.inStockOnly}</span>
                    <button
                      type="button"
                      onClick={() => updateUrl({ inStock: undefined })}
                      aria-label="Remove in-stock filter"
                      className="hover:opacity-75 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Product Grid */}
            {items.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="type-body-lg text-on-surface-variant">{t.noResults}</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {items.map((product) => {
                  const isWishlisted = wishlistIds.includes(product._id);
                  const outOfStock = product.stock <= 0;

                  return (
                    <Card
                      key={product._id}
                      className="h-full flex flex-col justify-between gap-4 p-4 rounded-[12px] hover:border-outline samaan-transition-state"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="relative w-full aspect-square rounded-[8px] bg-surface-container-low overflow-hidden">
                          <Link
                            href={`/products/${product._id}`}
                            className="block w-full h-full"
                          >
                            {product.mainImage?.url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.mainImage.url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center type-label-sm text-on-surface-variant">
                                {product._id}
                              </div>
                            )}
                          </Link>

                          {outOfStock && (
                            <Badge
                              variant="status"
                              tone="error"
                              className="absolute top-2 left-2 rounded-[4px]"
                            >
                              {t.outOfStock}
                            </Badge>
                          )}

                          <button
                            type="button"
                            onClick={() => toggleWishlist(product._id)}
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
                          href={`/products/${product._id}`}
                          className="flex flex-col gap-1 pt-1 hover:text-primary samaan-transition-state"
                        >
                          <h3 className="type-title-md text-on-surface">
                            {product.name}
                          </h3>
                          <p className="type-body-sm text-on-surface-variant line-clamp-2">
                            {product.description}
                          </p>
                        </Link>

                        <div className="pt-1">
                          <span className="type-title-lg text-on-surface tabular-nums">
                            {formatInr(product.price)}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        className="w-full"
                        disabled={outOfStock}
                        onClick={() => addToCart(toStoreItem(product))}
                      >
                        {outOfStock ? t.outOfStock : t.addToCart}
                      </Button>
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-outline-variant">
                <Button
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => updateUrl({ page: page - 1 })}
                >
                  {t.prev}
                </Button>
                <span className="type-label-lg text-on-surface-variant tabular-nums">
                  {t.pageOf(page, totalPages)}
                </span>
                <Button
                  variant="secondary"
                  disabled={page >= totalPages}
                  onClick={() => updateUrl({ page: page + 1 })}
                >
                  {t.next}
                </Button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
