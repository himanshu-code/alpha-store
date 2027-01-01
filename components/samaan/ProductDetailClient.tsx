"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { formatInr } from "@/lib/format";
import { useAddToCartWithToast } from "@/components/samaan/StoreProviders";
import { useUiStore } from "@/lib/store/ui-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { StorefrontHeader } from "@/components/samaan/StorefrontHeader";
import type { Product } from "@/lib/api/schemas/catalog";
import type { StoreProductItem } from "@/lib/i18n/home-copy";

export interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

const DETAIL_COPY = {
  en: {
    home: "Home",
    allProducts: "Products",
    inStock: "In Stock",
    outOfStock: "Out of stock",
    gstNote: "Inclusive of all taxes · Free delivery above ₹499",
    qty: "Quantity",
    addToCart: "Add to cart",
    saveWishlist: "Save to wishlist",
    savedWishlist: "Saved in wishlist",
    tabOverview: "Overview",
    tabSpecs: "Specifications",
    tabShipping: "Shipping & Returns",
    skuLabel: "SKU",
    categoryLabel: "Category",
    stockLabel: "Available Stock",
    shippingText:
      "Dispatched within 24 hours. 7-day easy replacement or refund on unused items.",
    relatedTitle: "You may also like",
  },
  hi: {
    home: "होम",
    allProducts: "उत्पाद",
    inStock: "स्टॉक में",
    outOfStock: "स्टॉक समाप्त",
    gstNote: "सभी करों सहित · ₹499 से अधिक पर मुफ़्त डिलीवरी",
    qty: "मात्रा",
    addToCart: "कार्ट में जोड़ें",
    saveWishlist: "विशलिस्ट में सहेजें",
    savedWishlist: "विशलिस्ट में सहेजा गया",
    tabOverview: "विवरण",
    tabSpecs: "विशेषताएं",
    tabShipping: "शिपिंग और वापसी",
    skuLabel: "SKU",
    categoryLabel: "श्रेणी",
    stockLabel: "उपलब्ध स्टॉक",
    shippingText:
      "24 घंटे के भीतर डिस्पैच। उपयोग न किए गए उत्पादों पर 7-दिन की आसान वापसी।",
    relatedTitle: "आपको ये भी पसंद आ सकते हैं",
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

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const lang = useUiStore((s) => s.lang);
  const addToCart = useAddToCartWithToast();
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const t = DETAIL_COPY[lang];

  const galleryImages = React.useMemo(() => {
    const urls = [
      product.mainImage?.url,
      ...(product.subImages ?? []).map((img) => img.url),
    ].filter((u): u is string => Boolean(u));
    return Array.from(new Set(urls));
  }, [product]);

  const [selectedImage, setSelectedImage] = useState<string | undefined>(
    galleryImages[0],
  );
  const [qty, setQty] = useState(1);

  const isWishlisted = wishlistIds.includes(product._id);
  const outOfStock = product.stock <= 0;

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <StorefrontHeader />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 type-body-sm text-on-surface-variant">
          <Link href="/" className="hover:text-primary">
            {t.home}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/products" className="hover:text-primary">
            {t.allProducts}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-primary capitalize"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-on-surface font-semibold">{product.name}</span>
        </nav>

        {/* 2-Column Detail Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="w-full aspect-square rounded-[16px] border border-outline-variant bg-surface-container-low overflow-hidden flex items-center justify-center">
              {selectedImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                />
              ) : (
                <span className="type-label-sm text-on-surface-variant">
                  SKU-{product._id}
                </span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="grid grid-cols-5 gap-3">
                {galleryImages.slice(0, 5).map((url) => {
                  const active = selectedImage === url;
                  return (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setSelectedImage(url)}
                      className={`aspect-square rounded-[8px] border bg-surface-container-low overflow-hidden samaan-transition-state cursor-pointer ${
                        active
                          ? "border-2 border-primary"
                          : "border-outline-variant hover:border-outline"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Info & Actions */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="status" tone="secondary" className="capitalize">
                {product.category}
              </Badge>
              <Badge variant="dot" tone={outOfStock ? "error" : "success"}>
                {outOfStock ? t.outOfStock : t.inStock}
              </Badge>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="type-headline-lg text-on-surface">{product.name}</h1>
              <p className="type-body-lg text-on-surface-variant">
                {product.description}
              </p>
            </div>

            <div className="flex flex-col gap-1 py-4 border-y border-outline-variant">
              <span className="type-display-lg text-on-surface tabular-nums">
                {formatInr(product.price)}
              </span>
              <span className="type-body-sm text-on-surface-variant">
                {t.gstNote}
              </span>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <span className="type-label-lg text-on-surface">{t.qty}</span>
                <div className="inline-flex items-center rounded-[8px] border border-outline-variant bg-surface">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-container-low cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center type-label-lg tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(Math.max(1, product.stock), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-container-low cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  disabled={outOfStock}
                  onClick={() => addToCart(toStoreItem(product), qty)}
                  className="flex-1 min-h-[48px]"
                >
                  {outOfStock ? t.outOfStock : t.addToCart}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => toggleWishlist(product._id)}
                  aria-pressed={isWishlisted}
                  className="min-h-[48px]"
                >
                  {isWishlisted ? `♥ ${t.savedWishlist}` : `♡ ${t.saveWishlist}`}
                </Button>
              </div>
            </div>

            {/* Details Tabs */}
            <Tabs defaultValue="overview" className="pt-2">
              <TabsList>
                <TabsTrigger value="overview">{t.tabOverview}</TabsTrigger>
                <TabsTrigger value="specs">{t.tabSpecs}</TabsTrigger>
                <TabsTrigger value="shipping">{t.tabShipping}</TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <p className="type-body-md text-on-surface-variant">
                  {product.description}
                </p>
              </TabsContent>
              <TabsContent value="specs">
                <dl className="grid grid-cols-2 gap-y-2 type-body-md">
                  <dt className="text-on-surface-variant">{t.skuLabel}</dt>
                  <dd className="type-label-sm text-on-surface">
                    SKU-SMN-{product._id}
                  </dd>
                  <dt className="text-on-surface-variant">{t.categoryLabel}</dt>
                  <dd className="text-on-surface capitalize">{product.category}</dd>
                  <dt className="text-on-surface-variant">{t.stockLabel}</dt>
                  <dd className="text-on-surface tabular-nums">{product.stock}</dd>
                </dl>
              </TabsContent>
              <TabsContent value="shipping">
                <p className="type-body-md text-on-surface-variant">
                  {t.shippingText}
                </p>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="flex flex-col gap-6 pt-6 border-t border-outline-variant">
            <h2 className="type-headline-md text-on-surface">{t.relatedTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rel) => (
                <Card
                  key={rel._id}
                  interactive
                  className="flex flex-col justify-between gap-3 p-4 rounded-[12px]"
                >
                  <Link href={`/products/${rel._id}`} className="flex flex-col gap-2">
                    <div className="aspect-square rounded-[8px] bg-surface-container-low overflow-hidden">
                      {rel.mainImage?.url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={rel.mainImage.url}
                          alt={rel.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <h3 className="type-title-md text-on-surface">{rel.name}</h3>
                    <p className="type-title-md text-primary tabular-nums">
                      {formatInr(rel.price)}
                    </p>
                  </Link>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
