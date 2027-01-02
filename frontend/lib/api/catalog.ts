import { cacheLife, cacheTag } from "next/cache";
import type { CatalogQuery, Category, Product } from "./schemas/catalog";

export const CATALOG_TAGS = {
  products: "catalog-products",
  categories: "catalog-categories",
  product: (id: string) => `catalog-product-${id}`,
} as const;

const BACKEND_BASE_URL = (
  process.env.BACKEND_URL ??
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  "http://localhost:8000"
).replace(/\/+$/, "");

interface BackendProductImage {
  id: string;
  url: string;
  alt_text?: string | null;
  is_primary: boolean;
  sort_order: number;
}

interface BackendProduct {
  id: string;
  sku: string;
  slug: string;
  category_slug: string;
  category_name_en: string;
  category_name_hi: string;
  title_en: string;
  title_hi: string;
  desc_en: string;
  desc_hi: string;
  price: number;
  price_paise: number;
  mrp: number | null;
  mrp_paise: number | null;
  badge_en: string | null;
  badge_hi: string | null;
  main_image_url: string | null;
  images: BackendProductImage[];
  quantity_available: number;
  in_stock: boolean;
  attributes: Record<string, unknown>;
}

interface BackendPaginatedProducts {
  products: BackendProduct[];
  total_products: number;
  page: number;
  limit: number;
  total_pages: number;
}

interface BackendCategory {
  id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  icon: string | null;
  product_count: number;
}

async function fetchFromBackend<T>(path: string): Promise<T | null> {
  const url = `${BACKEND_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Backend request failed (${response.status}): ${path}`);
  }

  return (await response.json()) as T;
}

function mapBackendProduct(p: BackendProduct): Product {
  const imageUrls =
    p.images.length > 0
      ? p.images.map((img) => ({ _id: img.id, url: img.url }))
      : p.main_image_url
        ? [{ url: p.main_image_url }]
        : [];

  return {
    _id: p.slug,
    name: p.title_en,
    description: p.desc_en,
    price: p.price,
    stock: p.quantity_available,
    category: p.category_slug,
    mainImage: { url: p.main_image_url ?? imageUrls[0]?.url ?? "" },
    subImages: imageUrls,
  };
}

export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAGS.products);

  const res = await fetchFromBackend<BackendPaginatedProducts>(
    "/api/v1/products?limit=48",
  );

  return (res?.products ?? []).map(mapBackendProduct);
}

export async function getProductById(productId: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAGS.products, CATALOG_TAGS.product(productId));

  const res = await fetchFromBackend<BackendProduct>(
    `/api/v1/products/${encodeURIComponent(productId)}`,
  );
  return res ? mapBackendProduct(res) : null;
}

export async function getAllCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAGS.categories);

  const res = await fetchFromBackend<BackendCategory[]>("/api/v1/categories");

  if (!Array.isArray(res)) {
    return [];
  }

  return res.map((cat) => ({
    _id: cat.slug,
    name: cat.name_en,
  }));
}

export interface FilteredCatalogResult {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function filterAndSortProducts(
  products: Product[],
  query: CatalogQuery,
  categories: Category[] = [],
): FilteredCatalogResult {
  const search = query.q?.toLowerCase();
  const categoryFilter = query.category?.toLowerCase();

  // Allow filtering by either category _id (slug) or category name
  const matchedCategoryIds = categoryFilter
    ? new Set(
        categories
          .filter(
            (cat) =>
              cat._id.toLowerCase() === categoryFilter ||
              cat.name.toLowerCase() === categoryFilter,
          )
          .map((cat) => cat._id.toLowerCase()),
      )
    : null;

  const filtered = products.filter((product) => {
    if (search) {
      const inName = product.name.toLowerCase().includes(search);
      const inDesc = product.description.toLowerCase().includes(search);
      if (!inName && !inDesc) return false;
    }

    if (categoryFilter) {
      const prodCat = product.category.toLowerCase();
      const matchesDirect = prodCat === categoryFilter;
      const matchesByName = matchedCategoryIds?.has(prodCat) ?? false;
      if (!matchesDirect && !matchesByName) return false;
    }

    if (query.minPrice !== undefined && product.price < query.minPrice) {
      return false;
    }
    if (query.maxPrice !== undefined && product.price > query.maxPrice) {
      return false;
    }

    if (query.inStock === true && product.stock <= 0) {
      return false;
    }
    if (query.inStock === false && product.stock > 0) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (query.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "newest": {
        const timeA = a.createdAt ? Date.parse(a.createdAt) : 0;
        const timeB = b.createdAt ? Date.parse(b.createdAt) : 0;
        return timeB - timeA;
      }
      case "relevance":
      default: {
        if (!search) return 0;
        const aTitleMatch = a.name.toLowerCase().startsWith(search) ? 1 : 0;
        const bTitleMatch = b.name.toLowerCase().startsWith(search) ? 1 : 0;
        return bTitleMatch - aTitleMatch;
      }
    }
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const safePage = Math.min(query.page, totalPages);
  const start = (safePage - 1) * query.limit;
  const items = sorted.slice(start, start + query.limit);

  return {
    items,
    total,
    page: safePage,
    limit: query.limit,
    totalPages,
  };
}
