import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { CATALOG_TAGS, getAllCategories } from "@/lib/api/catalog";
import { fetchFromFreeApi, FreeApiError } from "@/lib/api/freeapi-client";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  type SeedProductInput,
} from "@/lib/api/seed-data";

// Minimal valid 1x1 transparent PNG bytes for multipart mainImage upload
const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

function createTinyPngBlob(): Blob {
  const buffer = Buffer.from(TINY_PNG_BASE64, "base64");
  return new Blob([buffer], { type: "image/png" });
}

interface AuthResponse {
  data?: {
    accessToken?: string;
    user?: { _id?: string; role?: string; email?: string };
  };
}

interface CreateCategoryResponse {
  data?: {
    _id: string;
    name: string;
  };
}

interface CreateProductResponse {
  data?: {
    _id: string;
    name: string;
    price: number;
  };
}

interface SeedRequestBody {
  accessToken?: string;
  email?: string;
  password?: string;
  username?: string;
  categories?: string[];
  products?: SeedProductInput[];
}

async function resolveAdminToken(body: SeedRequestBody, authHeader: string | null): Promise<string> {
  if (body.accessToken) {
    return body.accessToken;
  }
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  const email = body.email ?? process.env.FREEAPI_ADMIN_EMAIL;
  const password = body.password ?? process.env.FREEAPI_ADMIN_PASSWORD;

  if (email && password) {
    console.info(`[Seed] Logging in admin user ${email}`);
    const loginRes = await fetchFromFreeApi<AuthResponse>("/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const token = loginRes?.data?.accessToken;
    if (!token) {
      throw new FreeApiError("Login succeeded but no accessToken returned", 502);
    }
    return token;
  }

  // Register a temporary ADMIN user when no credentials are provided
  const suffix = Date.now();
  const generatedUsername = body.username ?? `samaanadmin${suffix}`;
  const generatedEmail = `samaan.admin.${suffix}@example.com`;
  const generatedPassword = `Samaan@${suffix}`;

  console.info(`[Seed] Registering temporary ADMIN user ${generatedEmail}`);
  await fetchFromFreeApi<AuthResponse>("/users/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: generatedEmail,
      username: generatedUsername,
      password: generatedPassword,
      role: "ADMIN",
    }),
  });

  const loginRes = await fetchFromFreeApi<AuthResponse>("/users/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: generatedEmail,
      password: generatedPassword,
    }),
  });

  const token = loginRes?.data?.accessToken;
  if (!token) {
    throw new FreeApiError("Failed to obtain accessToken after admin registration", 502);
  }
  return token;
}

export async function POST(request: NextRequest) {
  console.info("[API] POST /api/catalog/seed");

  // Basic same-origin guard
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && !origin.includes(host)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  let body: SeedRequestBody = {};
  try {
    const text = await request.text();
    if (text) {
      body = JSON.parse(text) as SeedRequestBody;
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const accessToken = await resolveAdminToken(
      body,
      request.headers.get("authorization"),
    );

    const existingCategories = await getAllCategories().catch(() => []);
    const categoryMap = new Map<string, string>(
      existingCategories.map((cat) => [cat.name.toLowerCase(), cat._id]),
    );

    const createdCategories: Array<{ _id: string; name: string }> = [];

    const categoriesToSeed = body.categories?.length
      ? body.categories
      : SEED_CATEGORIES;
    const productsToSeed = body.products?.length ? body.products : SEED_PRODUCTS;

    for (const name of categoriesToSeed) {
      if (categoryMap.has(name.toLowerCase())) continue;

      const res = await fetchFromFreeApi<CreateCategoryResponse>(
        "/ecommerce/categories",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ name }),
        },
      );

      if (res?.data?._id) {
        categoryMap.set(name.toLowerCase(), res.data._id);
        createdCategories.push({ _id: res.data._id, name: res.data.name });
      }
    }

    const createdProducts: Array<{ _id: string; name: string; price: number }> = [];
    const errors: Array<{ name: string; error: string }> = [];

    for (const item of productsToSeed) {
      const categoryId = categoryMap.get(item.categoryName.toLowerCase());
      if (!categoryId) {
        errors.push({
          name: item.name,
          error: `Missing category ID for ${item.categoryName}`,
        });
        continue;
      }

      const formData = new FormData();
      formData.append("name", item.name);
      formData.append("description", item.description);
      formData.append("price", String(item.price));
      formData.append("stock", String(item.stock));
      formData.append("category", categoryId);
      formData.append("mainImage", createTinyPngBlob(), "product.png");

      try {
        const res = await fetchFromFreeApi<CreateProductResponse>(
          "/ecommerce/products",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            body: formData,
          },
        );

        if (res?.data?._id) {
          createdProducts.push({
            _id: res.data._id,
            name: res.data.name,
            price: res.data.price,
          });
        }
      } catch (err) {
        errors.push({
          name: item.name,
          error: err instanceof Error ? err.message : "Failed to create product",
        });
      }
    }

    revalidateTag(CATALOG_TAGS.products, "max");
    revalidateTag(CATALOG_TAGS.categories, "max");

    return NextResponse.json(
      {
        seeded: true,
        categoriesCreated: createdCategories,
        productsCreated: createdProducts,
        errors,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[API] Error in POST /api/catalog/seed:", error);
    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code, details: error.details },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error seeding FreeAPI catalog" },
      { status: 500 },
    );
  }
}
