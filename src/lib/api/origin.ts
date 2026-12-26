/**
 * Server-side origin of the Express API.
 * Never expose this through a NEXT_PUBLIC_ variable; Server Components and
 * Next.js route handlers proxy requests using the server-side cookie.
 */
export const API_ORIGIN = process.env.API_URL ?? "http://localhost:8000";
