import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { fetchFromDummyJson, FreeApiError } from "@/lib/api/freeapi-client";

const LoginBodySchema = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters."),
  password: z.string().min(1, "Password is required."),
});

interface DummyJsonLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  gender?: string;
  image?: string;
  accessToken: string;
  refreshToken?: string;
}

interface StoredDemoUser {
  id: number;
  username: string;
  email: string;
  password: string;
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

  const parsed = LoginBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const isProd = process.env.NODE_ENV === "production";

  try {
    const res = await fetchFromDummyJson<DummyJsonLoginResponse>("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: parsed.data.username,
        password: parsed.data.password,
        expiresInMins: 60,
      }),
    });

    if (!res?.accessToken) {
      return NextResponse.json(
        { error: "Login succeeded but accessToken was missing" },
        { status: 502 },
      );
    }

    const user = {
      id: res.id,
      username: res.username,
      email: res.email,
      firstName: res.firstName,
      lastName: res.lastName,
      image: res.image,
    };

    const response = NextResponse.json({ user }, { status: 200 });

    response.cookies.set("samaan_access_token", res.accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    if (res.refreshToken) {
      response.cookies.set("samaan_refresh_token", res.refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch (error) {
    // Fallback: if DummyJSON rejects credentials because /users/add isn't persisted,
    // check the locally registered user cookie from /api/auth/register.
    const demoCookie = request.cookies.get("samaan_demo_user")?.value;
    if (demoCookie) {
      try {
        const demoUser = JSON.parse(demoCookie) as StoredDemoUser;
        if (
          demoUser.username === parsed.data.username &&
          demoUser.password === parsed.data.password
        ) {
          const user = {
            id: demoUser.id,
            username: demoUser.username,
            email: demoUser.email,
          };
          const response = NextResponse.json({ user }, { status: 200 });
          response.cookies.set("samaan_access_token", `demo:${demoUser.username}`, {
            httpOnly: true,
            secure: isProd,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60,
          });
          return response;
        }
      } catch {
        // Ignore malformed cookie
      }
    }

    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error during login" },
      { status: 500 },
    );
  }
}
