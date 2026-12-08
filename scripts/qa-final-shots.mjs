#!/usr/bin/env node
/** Capture qa-out/final screenshots at 390 and 1440 for autopilot deliverables. */
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const PORT = process.env.KALASH_PORT || "3010";
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "qa-out/final";
fs.mkdirSync(OUT, { recursive: true });

const VPS = [
  { key: "390", w: 390, h: 844, mobile: true },
  { key: "1440", w: 1440, h: 900, mobile: false },
];

async function shot(page, name, vp) {
  const file = path.join(OUT, `${name}-${vp.key}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log("wrote", file);
}

async function dismissLoader(page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.removeItem("kalash-royal-temple-darshan-end");
    } catch {}
  });
  await page.goto(`${BASE}/demo/royal-temple`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForTimeout(2000);
  const skip = page.getByRole("button", { name: /^Skip$/i });
  if (await skip.isVisible({ timeout: 8000 }).catch(() => false)) {
    await skip.click();
    await page.waitForTimeout(900);
  }
}

const browser = await chromium.launch();
const report = { ok: true, notes: [] };

for (const vp of VPS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();

  // Landing
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(800);
  await shot(page, "landing", vp);

  // Templates
  await page.goto(`${BASE}/templates`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  await shot(page, "templates", vp);

  // 404
  await page.goto(`${BASE}/this-page-does-not-exist-kalash`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);
  await shot(page, "404", vp);

  // Login
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await shot(page, "login", vp);

  // Royal temple: top / events / rsvp
  await dismissLoader(page);
  await page.waitForTimeout(600);
  await shot(page, "royal-temple-top", vp);

  await page.evaluate(() => {
    const el = document.querySelector('[data-section="events"]');
    if (el) el.scrollIntoView({ block: "start" });
    try {
      const st = window.ScrollTrigger;
      if (st && typeof st.refresh === "function") st.refresh();
    } catch {}
  });
  await page.waitForTimeout(1200);
  await page.waitForFunction(
    () => {
      const card = document.querySelector('[data-section="events"] [data-reveal]');
      if (!card) return false;
      const op = Number.parseFloat(getComputedStyle(card).opacity || "0");
      return op >= 0.4;
    },
    { timeout: 5000 },
  ).catch(() => {});
  await shot(page, "royal-temple-events", vp);

  await page.evaluate(() => {
    const el = document.querySelector("#rsvp") || document.querySelector('[data-section="rsvp"]');
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo(0, Math.max(0, y));
    }
  });
  await page.waitForTimeout(1100);
  await shot(page, "royal-temple-rsvp", vp);

  // Demo login via API (cookie jar) then dashboard / editor / referrals
  const loginRes = await page.request.post(`${BASE}/api/auth/demo`, {
    data: {},
    headers: { "content-type": "application/json" },
  });
  if (!loginRes.ok()) {
    report.notes.push(`demo login ${loginRes.status()} at ${vp.key}`);
  }
  await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  await shot(page, "dashboard", vp);

  await page.goto(`${BASE}/dashboard/wedding_demo_royal-temple`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForTimeout(1000);
  await shot(page, "editor", vp);

  await page.goto(`${BASE}/dashboard/referrals`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const url = page.url();
  if (url.includes("/referrals")) {
    await shot(page, "referrals-paid", vp);
  } else {
    await shot(page, "referrals-redirect", vp);
    report.notes.push(`referrals redirected to ${url} at ${vp.key}`);
  }

  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
