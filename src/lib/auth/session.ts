import { headers } from "next/headers";
import { API_ORIGIN } from "@/lib/api/origin";
import type { NavSession, SessionUser } from "@/types/api";

/**
 * Resolves the current browser session on the server using /api/v1/auth/me.
 * Any failure is treated as a guest session so public pages never crash on
 * auth trouble. Email is deliberately not included (Path A identity).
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

    return {
      id: user.id,
      role: user.role,
      displayName: user.name ?? "Account",
      phone: user.phone
    };
  } catch {
    return null;
  }
}
