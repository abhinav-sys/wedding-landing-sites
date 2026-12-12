#!/usr/bin/env node
// Usage: KALASH_PORT=3001 node scripts/serve-prod.mjs   (after `npm run build`)
// Starts `next start` on KALASH_PORT (default 3000) so parallel git worktrees never fight over a port.
import { spawn } from "node:child_process";
const port = process.env.KALASH_PORT || "3000";
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], {
  stdio: "inherit",
  env: {
    ...process.env,
    AUTH_SECRET: process.env.AUTH_SECRET || "local-qa-only-secret-0123456789abcdef",
    // Local QA/prod-serve only — never set these in real Cloudflare production.
    ALLOW_DEMO_LOGIN: process.env.ALLOW_DEMO_LOGIN || "true",
    KALASH_FORCE_LOCAL: process.env.KALASH_FORCE_LOCAL || "1",
  },
});
child.on("exit", (c) => process.exit(c ?? 0));
