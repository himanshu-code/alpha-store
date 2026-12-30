import { cacheLife, cacheTag } from "next/cache";
import { fetchFromDummyJson } from "./freeapi-client";
import type { CatalogQuery, Category, Product } from "./schemas/catalog";

export const CATALOG_TAGS = {
  products: "catalog-products",
  categories: "catalog-categories",
  product: (id: string) => `catalog-product-${id}`,
} as const;

interface DummyJsonProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  thumbnail: string;
  images?: string[];
  meta?: {
    createdAt?: string;
    updatedAt?: string;
  };
}

interface DummyJsonProductsResponse {
  products: DummyJsonProduct[];
  total: number;
  skip: number;
  limit: number;
}

interface DummyJsonCategory {
  slug: string;
  name: string;
  url: string;
}

function mapDummyProduct(p: DummyJsonProduct): Product {
  return {
    _id: String(p.id),
    name: p.title,
    description: p.description,
    price: Math.round(p.price * 85),
    stock: p.stock,
    category: p.category,
    mainImage: { url: p.thumbnail },
    subImages: (p.images ?? []).map((url) => ({ url })),
    createdAt: p.meta?.createdAt,
    updatedAt: p.meta?.updatedAt,
  };
}

export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAGS.products);

  const res = await fetchFromDummyJson<DummyJsonProductsResponse>(
    "/products?limit=0",
  );

  return (res?.products ?? []).map(mapDummyProduct);
}

export async function getProductById(productId: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAGS.products, CATALOG_TAGS.product(productId));

  const res = await fetchFromDummyJson<DummyJsonProduct>(
    `/products/${encodeURIComponent(productId)}`,
  );
  return res ? mapDummyProduct(res) : null;
}

export async function getAllCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAGS.categories);

  const res = await fetchFromDummyJson<DummyJsonCategory[]>(
    "/products/categories",
  );

  if (!Array.isArray(res)) {
    return [];
  }

  return res.map((cat) => ({
    _id: cat.slug,
    name: cat.name,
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
