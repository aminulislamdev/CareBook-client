import { API_ORIGIN } from "@/lib/api/origin";
import { headers } from "next/headers";
import type { NavSession, SessionUser } from "@/types/api";


/**
 * Resolves the current browser session on the server. Any failure is treated
 * as a guest session so a public page never crashes on auth trouble.
 */
export async function getNavSession(): Promise<NavSession | null> {
  try {
    const cookie = (await headers()).get("cookie") ?? "";
    if (cookie === "") {
      return null;
    }

    const meResponse = await fetch(`${API_ORIGIN}/api/v1/auth/me`, {
      cache: "no-store",
      headers: { cookie }
    });
    if (!meResponse.ok) {
      return null;
    }

    const { data: user } = (await meResponse.json()) as { data: SessionUser };

    let displayName = "Account";
    let email: string | null = null;
    try {
      const sessionResponse = await fetch(`${API_ORIGIN}/api/auth/get-session`, {
        cache: "no-store",
        headers: { cookie }
      });
      if (sessionResponse.ok) {
        const payload = (await sessionResponse.json()) as {
          user?: { name?: string; email?: string };
        };
        displayName = payload.user?.name ?? displayName;
        email = payload.user?.email ?? null;
      }
    } catch {
      // Name and email are optional for the nav.
    }

    return { id: user.id, role: user.role, displayName, email };
  } catch {
    return null;
  }
}
