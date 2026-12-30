import { Suspense } from "react";
import StorefrontHome from "@/components/samaan/StorefrontHome";
import { getAllCategories, getAllProducts } from "@/lib/api/catalog";
import type { Product } from "@/lib/api/schemas/catalog";
import {
  FALLBACK_PRODUCTS,
  STORE_CATEGORIES,
  type StoreCategoryTile,
  type StoreProductItem,
} from "@/lib/i18n/home-copy";

const ICON_CYCLE: StoreCategoryTile["icon"][] = [
  "devices",
  "kitchen",
  "apparel",
  "desk",
  "travel",
  "dining",
];

function mapApiProduct(p: Product): StoreProductItem {
  return {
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
  };
}

async function HomeWithCatalog() {
  let products: StoreProductItem[] = FALLBACK_PRODUCTS;
  let categories: StoreCategoryTile[] = STORE_CATEGORIES;
  let useLiveApi = false;

  try {
    const [apiProducts, apiCategories] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
    ]);

    if (apiProducts.length > 0) {
      useLiveApi = true;
      products = apiProducts.slice(0, 24).map(mapApiProduct);

      if (apiCategories.length > 0) {
        const countByCategory = new Map<string, number>();
        for (const p of apiProducts) {
          countByCategory.set(
            p.category,
            (countByCategory.get(p.category) ?? 0) + 1,
          );
        }

        categories = apiCategories.slice(0, 6).map((cat, idx) => {
          const count = countByCategory.get(cat._id) ?? 0;
          return {
            key: cat._id,
            titleEn: cat.name,
            titleHi: cat.name,
            countEn: `${count} items`,
            countHi: `${count} उत्पाद`,
            icon: ICON_CYCLE[idx % ICON_CYCLE.length],
          };
        });
      }
    }
  } catch (error) {
    console.error("[HomePage] Failed to load live catalog, using fallback:", error);
  }

  return (
    <StorefrontHome
      initialProducts={products}
      initialCategories={categories}
      useLiveApi={useLiveApi}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <StorefrontHome
          initialProducts={FALLBACK_PRODUCTS}
          initialCategories={STORE_CATEGORIES}
          useLiveApi={false}
        />
      }
    >
      <HomeWithCatalog />
    </Suspense>
  );
}
