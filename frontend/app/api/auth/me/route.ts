import { NextRequest, NextResponse } from "next/server";
import { fetchFromDummyJson, FreeApiError } from "@/lib/api/freeapi-client";

interface DummyJsonUser {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  image?: string;
}

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get("samaan_access_token")?.value;

  if (!accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (accessToken.startsWith("demo:")) {
    const demoCookie = request.cookies.get("samaan_demo_user")?.value;
    if (demoCookie) {
      try {
        const parsed = JSON.parse(demoCookie) as DummyJsonUser;
        return NextResponse.json(
          {
            user: {
              id: parsed.id,
              username: parsed.username,
              email: parsed.email,
            },
          },
          { status: 200 },
        );
      } catch {
        return NextResponse.json({ error: "Invalid session" }, { status: 401 });
      }
    }
  }

  try {
    const user = await fetchFromDummyJson<DummyJsonUser>("/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    if (error instanceof FreeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Unexpected error fetching current user" },
      { status: 500 },
    );
  }
}
