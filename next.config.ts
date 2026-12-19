import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Parent dirs (e.g. a stray home-folder package-lock.json) confuse Next's output
// file tracing on this machine; pin the root to the app directory.
const appRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  outputFileTracingRoot: appRoot,
  ...(process.env.KALASH_DIST_DIR ? { distDir: process.env.KALASH_DIST_DIR } : {}),
  async headers() {
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    const images = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    return [
      { source: "/templates/:path*", headers: immutable },
      { source: "/marketing/:path*", headers: immutable },
      { source: "/audio/:path*", headers: immutable },
      { source: "/images/:path*", headers: images },
      ...(process.env.NODE_ENV === "production"
        ? [{ source: "/_next/static/:path*", headers: immutable }]
        : []),
    ];
  },
};

export default nextConfig;
