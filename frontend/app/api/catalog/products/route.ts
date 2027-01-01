import { NextRequest, NextResponse } from "next/server";
import {
  filterAndSortProducts,
  getAllCategories,
  getAllProducts,
} from "@/lib/api/catalog";
import { FreeApiError } from "@/lib/api/freeapi-client";
import { CatalogQuerySchema } from "@/lib/api/schemas/catalog";

export async function GET(request: NextRequest) {
  console.info(`[API] GET /api/catalog/products${request.nextUrl.search}`);
  const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = CatalogQuerySchema.safeParse(rawParams);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid catalog query parameters",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const [products, categories] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
    ]);

    const result = filterAndSortProducts(products, parsed.data, categories);

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("[API] Error in GET /api/catalog/products:", error);
    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error fetching catalog products" },
      { status: 500 },
    );
  }
}
