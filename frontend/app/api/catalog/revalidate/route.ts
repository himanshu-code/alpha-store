import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { CATALOG_TAGS } from "@/lib/api/catalog";

export async function POST(request: NextRequest) {
  const secret = process.env.CATALOG_REVALIDATE_SECRET;
  if (secret) {
    const provided = request.headers.get("x-revalidate-secret");
    if (provided !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else {
    // Basic same-origin check when no secret is configured
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host && !origin.includes(host)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
    }
  }

  revalidateTag(CATALOG_TAGS.products, "max");
  revalidateTag(CATALOG_TAGS.categories, "max");

  return NextResponse.json(
    {
      revalidated: true,
      tags: [CATALOG_TAGS.products, CATALOG_TAGS.categories],
    },
    { status: 200 },
  );
}
