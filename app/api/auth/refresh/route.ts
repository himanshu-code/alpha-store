import { NextRequest, NextResponse } from "next/server";
import { fetchFromDummyJson, FreeApiError } from "@/lib/api/freeapi-client";

interface DummyJsonRefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && !origin.includes(host)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const refreshToken = request.cookies.get("samaan_refresh_token")?.value;
  if (!refreshToken) {
    return NextResponse.json({ error: "Missing refresh token" }, { status: 401 });
  }

  try {
    const res = await fetchFromDummyJson<DummyJsonRefreshResponse>(
      "/auth/refresh",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refreshToken,
          expiresInMins: 60,
        }),
      },
    );

    if (!res?.accessToken) {
      return NextResponse.json(
        { error: "Refresh failed: missing accessToken" },
        { status: 502 },
      );
    }

    const response = NextResponse.json({ refreshed: true }, { status: 200 });
    const isProd = process.env.NODE_ENV === "production";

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
    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error refreshing session" },
      { status: 500 },
    );
  }
}
