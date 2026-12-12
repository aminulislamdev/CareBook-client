import { createAuthClient } from "better-auth/react";

/**
 * Browser auth client. Requests go to /api/auth on the web origin, which is
 * proxied to the Express Better Auth handler.
 */
const baseURL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

export const authClient = createAuthClient({
  baseURL,
  basePath: "/api/auth"
});
