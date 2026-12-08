#!/usr/bin/env node
/**
 * D16+D17: Capture 390x844 mobile screenshots of /demo/royal-temple
 * (Hero, Invitation card, Pheras/Celebrations) into public/marketing/rt-poster-{1,2,3}.webp (<= 80 KB each).
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const baseUrl = (
  process.argv[2] || `http://127.0.0.1:${process.env.KALASH_PORT || 3000}`
).replace(/\/$/, "");
const outDir = path.join(process.cwd(), "public", "marketing");
fs.mkdirSync(outDir, { recursive: true });

async function saveBoundedWebp(pngBuf, outPath, maxBytes = 80 * 1024) {
  for (const quality of [78, 68, 58, 48, 38]) {
    const webp = await sharp(pngBuf)
      .resize(390, 844, { fit: "cover" })
      .webp({ quality, effort: 6 })
      .toBuffer();
    if (webp.length <= maxBytes || quality === 38) {
      fs.writeFileSync(outPath, webp);
      console.log(`wrote ${path.relative(process.cwd(), outPath)} (${webp.length} bytes, q=${quality})`);
      return;
    }
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => false });
    });

    const page = await context.newPage();
    await page.goto(`${baseUrl}/demo/royal-temple`, { waitUntil: "networkidle", timeout: 45000 });

    // Dismiss loader via real CTA tap
    const cta = page.getByRole("button", { name: /blessing|आशीर्वाद/i });
    await cta.waitFor({ state: "visible", timeout: 15000 });
    await page.waitForTimeout(300);
    await cta.click();
    await page.waitForTimeout(1400);

    // Hide the bottom demo sticky bar so posters show pure invite scenes
    await page.evaluate(() => {
      document.querySelectorAll('a[href^="/login?template="], a[href="/templates"]').forEach((el) => {
        if (el instanceof HTMLElement) el.style.display = "none";
      });
    });

    // Poster 1: Hero approach
    await saveBoundedWebp(await page.screenshot(), path.join(outDir, "rt-poster-1.webp"));

    // Scroll with Lenis-friendly wheel events to Invitation scene
    const scrollUntilVisible = async (selector, maxSteps = 22) => {
      for (let i = 0; i < maxSteps; i++) {
        const hit = await page.evaluate((sel) => {
          const el = document.querySelector(sel);
          if (!el) return false;
          const r = el.getBoundingClientRect();
          return r.top >= -100 && r.top <= 220;
        }, selector);
        if (hit) break;
        await page.mouse.wheel(0, 320);
        await page.waitForTimeout(260);
      }
    };

    await scrollUntilVisible('[data-cinematic-scene="invitation"]');
    // Scrub slightly into invitation so Ganesh + names reveal
    await page.mouse.wheel(0, 260);
    await page.waitForTimeout(1500);
    await saveBoundedWebp(await page.screenshot(), path.join(outDir, "rt-poster-2.webp"));

    // Scroll to Pheras / Mandap or Celebrations
    await scrollUntilVisible('[data-cinematic-scene="mandap"]', 32);
    await page.mouse.wheel(0, 220);
    await page.waitForTimeout(900);
    await saveBoundedWebp(await page.screenshot(), path.join(outDir, "rt-poster-3.webp"));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
