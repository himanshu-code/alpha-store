import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProductById } from "@/lib/api/catalog";
import { FreeApiError } from "@/lib/api/freeapi-client";

const ProductIdSchema = z.string().trim().min(1).max(64);

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ productId: string }> },
) {
  const { productId } = await context.params;
  console.info(`[API] GET /api/catalog/products/${productId}`);
  const parsedId = ProductIdSchema.safeParse(productId);

  if (!parsedId.success) {
    return NextResponse.json(
      { error: "Invalid product ID" },
      { status: 400 },
    );
  }

  try {
    const product = await getProductById(parsedId.data);

    return NextResponse.json(
      { product },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (error) {
    console.error(`[API] Error in GET /api/catalog/products/${productId}:`, error);
    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error fetching product" },
      { status: 500 },
    );
  }
}
