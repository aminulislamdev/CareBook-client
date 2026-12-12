import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // npm workspaces hoist dependencies to the repo root; scripts run from apps/web.
    root: path.resolve(process.cwd(), "../..")
  }
};

export default nextConfig;
