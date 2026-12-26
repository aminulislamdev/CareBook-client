import { API_ORIGIN } from "@/lib/api/origin";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { SessionUser } from "@/types/api";


/**
 * Server-side role gate for protected App Router pages.
 * The API remains the authoritative authorization boundary; this avoids
 * rendering an unauthorized dashboard at all.
 */
export async function requireRole(
  role: SessionUser["role"],
  returnTo = "/"
): Promise<SessionUser> {
  const cookie = (await headers()).get("cookie") ?? "";
  const response = await fetch(`${API_ORIGIN}/api/v1/auth/me`, {
    cache: "no-store",
    headers: cookie.length > 0 ? { cookie } : {}
  });

  if (response.status === 401) {
    redirect(`/sign-in?returnTo=${encodeURIComponent(returnTo)}`);
  }

  if (!response.ok) {
    throw new Error(`Session lookup failed with status ${response.status}`);
  }

  const { data: user } = (await response.json()) as { data: SessionUser };
  if (user.role !== role) {
    redirect("/403");
  }

  return user;
}
