import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

export const DEFAULT_LIVE_URL = "https://kalash.kalash-weddings.workers.dev";

export function parseQaArgs(defaultSubdir = "baseline") {
  const args = process.argv.slice(2);
  const urlArg = args.find((a) => !a.startsWith("-"));
  const baseUrl = (urlArg || process.env.KALASH_QA_URL || DEFAULT_LIVE_URL).replace(/\/$/, "");
  const outArg = args.find((a) => a.startsWith("--outDir="))?.split("=")[1];
  const outDir = path.resolve(
    process.cwd(),
    outArg || path.join("qa-out", "next", defaultSubdir),
  );
  fs.mkdirSync(outDir, { recursive: true });
  return { baseUrl, outDir };
}

export async function launchBrowser() {
  const bundledExe = chromium.executablePath();
  if (bundledExe && fs.existsSync(bundledExe)) {
    return chromium.launch({ headless: true });
  }
  return chromium.launch({ headless: true, channel: "chrome" });
}

/**
 * Navigates to `url` with up to 5 retries on 5xx / transient Cloudflare errors,
 * recording exact attempt/5xx tallies.
 */
export async function gotoWithRetry(page, url, tally, opts = {}) {
  const maxTries = 5;
  let lastStatus = 0;
  for (let attempt = 1; attempt <= maxTries; attempt++) {
    tally.attempts += 1;
    try {
      const resp = await page.goto(url, {
        waitUntil: opts.waitUntil || "networkidle",
        timeout: 45000,
      });
      lastStatus = resp ? resp.status() : 0;
      if (lastStatus >= 500 || lastStatus === 0) {
        tally.status5xx += 1;
        tally.errors.push({ attempt, url, status: lastStatus });
        await page.waitForTimeout(700 * attempt);
        continue;
      }
      tally.succeeded += 1;
      return { status: lastStatus, ok: true };
    } catch (err) {
      tally.errors.push({ attempt, url, error: String(err).slice(0, 120) });
      await page.waitForTimeout(700 * attempt);
    }
  }
  return { status: lastStatus, ok: false };
}

/** Skip envelope cleanly via DOM evaluate click and wait until overlay disappears. */
export async function skipEnvelope(page) {
  await page.waitForSelector('[data-testid="envelope-skip"], [data-cinematic-scene="approach"]', {
    timeout: 15000,
  });
  await page.evaluate(() => {
    const skip = document.querySelector('[data-testid="envelope-skip"]');
    if (skip instanceof HTMLElement) skip.click();
  });
  await page.waitForTimeout(650);
  await page.waitForFunction(
    () => !document.querySelector('[data-envelope-overlay="1"]'),
    null,
    { timeout: 6000 },
  ).catch(() => {});
}
