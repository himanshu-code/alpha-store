import { Suspense } from "react";
import ProductListingClient from "@/components/samaan/ProductListingClient";
import {
  filterAndSortProducts,
  getAllCategories,
  getAllProducts,
} from "@/lib/api/catalog";
import { CatalogQuerySchema } from "@/lib/api/schemas/catalog";

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function ProductsContent({ searchParams }: ProductsPageProps) {
  const raw = await searchParams;
  const normalized: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string") normalized[k] = v;
    else if (Array.isArray(v) && typeof v[0] === "string") normalized[k] = v[0];
  }

  const parsed = CatalogQuerySchema.safeParse(normalized);
  const query = parsed.success
    ? parsed.data
    : CatalogQuerySchema.parse({});

  const [allProducts, categories] = await Promise.all([
    getAllProducts().catch(() => []),
    getAllCategories().catch(() => []),
  ]);

  const result = filterAndSortProducts(allProducts, query, categories);

  return (
    <ProductListingClient
      items={result.items}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
      categories={categories}
      query={query}
    />
  );
}

export default function ProductsPage(props: ProductsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8">
          <div className="h-96 rounded-[12px] bg-surface-container-low animate-pulse" />
        </div>
      }
    >
      <ProductsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
