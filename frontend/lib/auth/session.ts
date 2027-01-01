import { cookies } from "next/headers";
import { fetchFromDummyJson } from "@/lib/api/freeapi-client";

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  image?: string;
}

export async function getServerSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("samaan_access_token")?.value;

  if (!accessToken) {
    return null;
  }

  if (accessToken.startsWith("demo:")) {
    const demoCookie = cookieStore.get("samaan_demo_user")?.value;
    if (!demoCookie) return null;
    try {
      const parsed = JSON.parse(demoCookie) as SessionUser;
      return {
        id: parsed.id,
        username: parsed.username,
        email: parsed.email,
      };
    } catch {
      return null;
    }
  }

  try {
    const user = await fetchFromDummyJson<SessionUser>("/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return user;
  } catch {
    return null;
  }
}
