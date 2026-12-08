#!/usr/bin/env node
// Usage: node scripts/qa-weight.mjs <url> [--first-load-mb=1.2] [--journey-mb=2.5] [--skip="Skip"]
// Measures real transferred bytes on a cold 390x844 mobile load (first load) and after a slow scroll to the bottom (journey),
// and fails on hydration/console errors. Exit code 1 on any budget breach.
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith("--")) || `http://127.0.0.1:${process.env.KALASH_PORT || 3000}/demo/royal-temple`;
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || "").split("=")[1] ?? d;
const FIRST_MB = parseFloat(opt("first-load-mb", "1.2"));
const JOURNEY_MB = parseFloat(opt("journey-mb", "2.5"));
const SKIP = opt("skip", "Skip");

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 300)));
page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));

const cdp = await ctx.newCDPSession(page);
await cdp.send("Network.enable");
await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
let bytes = 0;
let requests = 0;
const byType = {};
const types = new Map();
cdp.on("Network.responseReceived", (e) => types.set(e.requestId, e.type));
cdp.on("Network.loadingFinished", (e) => {
  bytes += e.encodedDataLength;
  requests += 1;
  const t = types.get(e.requestId) || "Other";
  byType[t] = (byType[t] || 0) + e.encodedDataLength;
});

await page.goto(url, { waitUntil: "load", timeout: 120_000 });
await page.waitForTimeout(4000); // first-load window: hero + intro, no scrolling
const first = { bytes, requests, byType: { ...byType } };

// Skip an intro if present, then scroll slowly to the bottom in ~0.8 viewport steps.
try {
  const skip = page.getByRole("button", { name: new RegExp(`^${SKIP}$`, "i") });
  if (await skip.isVisible({ timeout: 500 })) await skip.click();
} catch {}
let y = 0;
for (let i = 0; i < 80; i++) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  if (y >= h - 844) break;
  y += 680;
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(450);
}
await page.waitForTimeout(2500);
const journey = { bytes, requests, byType: { ...byType } };
await browser.close();

const mb = (n) => +(n / 1e6).toFixed(2);
const hydration = errors.filter((e) => /hydrat|did not match|#418|#423|#425/i.test(e));
const report = {
  url,
  firstLoad: { MB: mb(first.bytes), requests: first.requests, byType: Object.fromEntries(Object.entries(first.byType).map(([k, v]) => [k, mb(v)])) },
  journey: { MB: mb(journey.bytes), requests: journey.requests, byType: Object.fromEntries(Object.entries(journey.byType).map(([k, v]) => [k, mb(v)])) },
  budget: { firstLoadMB: FIRST_MB, journeyMB: JOURNEY_MB },
  hydrationErrors: hydration,
  consoleErrors: [...new Set(errors)].slice(0, 8),
};
console.log(JSON.stringify(report, null, 2));
const fail = [];
if (report.firstLoad.MB > FIRST_MB) fail.push(`first load ${report.firstLoad.MB} MB > ${FIRST_MB} MB`);
if (report.journey.MB > JOURNEY_MB) fail.push(`journey ${report.journey.MB} MB > ${JOURNEY_MB} MB`);
if (hydration.length) fail.push(`${hydration.length} hydration error(s)`);
if (fail.length) {
  console.error("QA-WEIGHT FAIL:\n - " + fail.join("\n - "));
  process.exit(1);
}
console.log("QA-WEIGHT PASS");
