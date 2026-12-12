import { NextResponse, type NextRequest } from "next/server";

// Must match the session cookie configured for Better Auth.
// TODO(auth): read this from the validated environment when UD-03 is resolved.
const SESSION_COOKIE = "forcarebook.session_token";

const PROTECTED_PREFIXES = ["/patient", "/doctor", "/clinic", "/admin", "/account", "/notifications"];

/**
 * Coarse redirect only. Authorization is enforced by the API and by the
 * server components; this proxy is not a security boundary.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (isProtected && !request.cookies.has(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/sign-in";
    url.searchParams.set("returnTo", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/patient/:path*",
    "/doctor/:path*",
    "/clinic/:path*",
    "/admin/:path*",
    "/account/:path*",
    "/notifications/:path*"
  ]
};
