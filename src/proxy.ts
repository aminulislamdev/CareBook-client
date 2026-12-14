import { NextResponse, type NextRequest } from "next/server";

// TODO(auth): read the cookie name from the validated environment when UD-03
// is resolved. Better Auth currently issues "better-auth.session_token"; the
// legacy name is still accepted.
const SESSION_COOKIES = ["better-auth.session_token", "forcarebook.session_token"];

const PROTECTED_PREFIXES = ["/patient", "/doctor", "/clinic", "/admin", "/account", "/notifications"];

/**
 * Coarse redirect only. Authorization is enforced by the API and by the
 * server components; this proxy is not a security boundary.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (isProtected && !SESSION_COOKIES.some((name) => request.cookies.has(name))) {
    const url = request.nextUrl.clone();
    // TODO(auth-routes): align with the documented /auth/sign-in route once the
    // web auth routes are restructured; the current route is /sign-in.
    url.pathname = "/sign-in";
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
