import { NextResponse } from "next/server";
import { getAllCategories } from "@/lib/api/catalog";
import { FreeApiError } from "@/lib/api/freeapi-client";

export async function GET() {
  console.info("[API] GET /api/catalog/categories");
  try {
    const categories = await getAllCategories();

    return NextResponse.json(
      { categories },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      },
    );
  } catch (error) {
    console.error("[API] Error in GET /api/catalog/categories:", error);
    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error fetching categories" },
      { status: 500 },
    );
  }
}
