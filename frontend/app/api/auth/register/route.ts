import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { fetchFromDummyJson, FreeApiError } from "@/lib/api/freeapi-client";

const RegisterBodySchema = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter.")
    .regex(/[0-9]/, "Password must contain at least 1 number."),
});

interface DummyJsonAddUserResponse {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && !origin.includes(host)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = RegisterBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const user = await fetchFromDummyJson<DummyJsonAddUserResponse>(
      "/users/add",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: parsed.data.username,
          email: parsed.data.email,
          password: parsed.data.password,
        }),
      },
    );

    const response = NextResponse.json(
      { user, registered: true },
      { status: 201 },
    );

    // DummyJSON /users/add does not persist new users for /auth/login,
    // so we store the newly registered user in an httpOnly cookie for local login.
    response.cookies.set(
      "samaan_demo_user",
      JSON.stringify({
        id: user.id,
        username: parsed.data.username,
        email: parsed.data.email,
        password: parsed.data.password,
      }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      },
    );

    return response;
  } catch (error) {
    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error during registration" },
      { status: 500 },
    );
  }
}
