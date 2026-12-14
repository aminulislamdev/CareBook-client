import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // npm workspaces hoist dependencies to the repo root; scripts run from apps/web.
    root: path.resolve(process.cwd(), "../..")
  },
  async rewrites() {
    const apiOrigin = process.env.API_URL ?? "http://localhost:8000";

    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiOrigin}/api/v1/:path*`
      }
    ];
  }
};

export default nextConfig;
