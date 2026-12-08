import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Parent dirs (e.g. a stray home-folder package-lock.json) confuse Next's output
// file tracing on this machine; pin the root to the app directory.
const appRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  outputFileTracingRoot: appRoot,
  ...(process.env.KALASH_DIST_DIR ? { distDir: process.env.KALASH_DIST_DIR } : {}),
};

export default nextConfig;
