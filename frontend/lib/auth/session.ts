import { auth } from "@/lib/auth/server";

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
}

export async function getServerSessionUser(): Promise<SessionUser | null> {
  try {
    const { data } = await auth.getSession();
    const user = data?.user;
    if (!user?.id || !user?.email) {
      return null;
    }
    return {
      id: user.id,
      email: user.email,
      name: user.name ?? null,
      image: user.image ?? null,
    };
  } catch {
    return null;
  }
}
