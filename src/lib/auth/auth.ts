import { NextResponse, type NextRequest } from "next/server";

/**
 * Server-side auth proxy.
 *
 * Better Auth runs in the Express API (apps/api). The web app forwards
 * /api/auth/* to it so the session cookie stays first-party on the web origin.
 * API_URL must be the Express origin, e.g. http://localhost:8000.
 */
const API_ORIGIN = process.env.API_URL ?? "http://localhost:8000";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length"
]);

export async function proxyAuthRequest(request: NextRequest): Promise<Response> {
  const target = new URL(
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
    API_ORIGIN
  );

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual"
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  try {
    const upstream = await fetch(target, init);
    const responseHeaders = new Headers();

    upstream.headers.forEach((value, key) => {
      const name = key.toLowerCase();
      if (name !== "set-cookie" && !HOP_BY_HOP_HEADERS.has(name)) {
        responseHeaders.set(key, value);
      }
    });

    for (const cookie of upstream.headers.getSetCookie()) {
      responseHeaders.append("set-cookie", cookie);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders
    });
  } catch {
    return NextResponse.json(
      {
        code: "AUTH_UPSTREAM_UNAVAILABLE",
        title: "Authentication service unavailable"
      },
      { status: 502 }
    );
  }
}
