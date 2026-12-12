#!/usr/bin/env node
// Captures 390x844 and 1440x900 screenshots of /dashboard, /dashboard/[id], /privacy, /terms, /refunds
// after signing in with the demo account (requires KALASH_FORCE_LOCAL=1 + ALLOW_DEMO_LOGIN=true).
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const baseUrl = (process.argv[2] || `http://127.0.0.1:${process.env.KALASH_PORT || 3000}`).replace(/\/$/, "");
const outRoot = process.argv[3] || "qa-out/polish2";
fs.mkdirSync(outRoot, { recursive: true });

const VPS = [
  { key: "m", w: 390, h: 844, mobile: true },
  { key: "d", w: 1440, h: 900, mobile: false },
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const setupPage = await ctx.newPage();

// Sign in via /api/auth/demo and seed a demo wedding if none exist
await setupPage.goto(`${baseUrl}/login`, { waitUntil: "domcontentloaded" });
const loginRes = await setupPage.evaluate(async () => {
  const r = await fetch("/api/auth/demo", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  return r.ok;
});
if (!loginRes) {
  throw new Error("Demo login failed — ensure ALLOW_DEMO_LOGIN=true and KALASH_FORCE_LOCAL=1");
}

const weddingId = await setupPage.evaluate(async () => {
  const listRes = await fetch("/api/weddings");
  const listJson = await listRes.json();
  if (listJson.weddings && listJson.weddings.length > 0) {
    return listJson.weddings[0].id;
  }
  const createRes = await fetch("/api/weddings", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ templateId: "royal-temple" }),
  });
  const createJson = await createRes.json();
  return createJson.wedding.id;
});

const cookies = await ctx.cookies();
await ctx.close();

const routes = [
  { name: "dashboard", path: "/dashboard" },
  { name: "editor", path: `/dashboard/${weddingId}` },
  { name: "privacy", path: "/privacy" },
  { name: "terms", path: "/terms" },
  { name: "refunds", path: "/refunds" },
];

for (const route of routes) {
  const dir = path.join(outRoot, route.name);
  fs.mkdirSync(dir, { recursive: true });
  for (const vp of VPS) {
    const vpCtx = await browser.newContext({
      viewport: { width: vp.w, height: vp.h },
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
    });
    await vpCtx.addCookies(cookies);
    const page = await vpCtx.newPage();
    await page.goto(`${baseUrl}${route.path}`, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForTimeout(800);
    const file = path.join(dir, `${vp.key}-000.png`);
    await page.screenshot({ path: file, fullPage: true });
    // Also create normalized sheet thumbnail
    const meta = await sharp(file).metadata();
    await sharp(file)
      .resize(Math.min(1200, meta.width || vp.w))
      .jpeg({ quality: 80 })
      .toFile(path.join(dir, `sheet-${vp.key}.jpg`));
    await vpCtx.close();
  }
}

await browser.close();
console.log(`QA-AUTH-SHOTS PASS: captured ${routes.length} routes to ${outRoot}`);
