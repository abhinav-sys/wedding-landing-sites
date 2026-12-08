import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

async function dismissLoader(page: Page) {
  await page.addInitScript(() => {
    try {
      window.sessionStorage.removeItem("kalash-royal-temple-darshan-end");
    } catch {
      /* noop */
    }
  });
  await page.goto("/demo/royal-temple", { waitUntil: "domcontentloaded" });
  const skip = page.getByRole("button", { name: "Skip" });
  try {
    await skip.waitFor({ state: "visible", timeout: 4_000 });
    await skip.click();
  } catch {
    /* already past */
  }
  await page.waitForSelector('[data-cinematic-scene="approach"]', { timeout: 30_000 });
  await page.waitForTimeout(800);
}

test.describe("royal-temple continuity", () => {
  test("no dark-gap frames across scroll (luminance heuristic)", async ({ page }) => {
    test.setTimeout(180_000);
    await dismissLoader(page);
    await page.setViewportSize({ width: 390, height: 844 });

    const gaps: Array<{ y: number; lum: number; sd: number }> = [];
    const step = Math.round(844 * 0.5);
    let y = 0;
    const maxY = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );

    for (let i = 0; i < 40 && y <= maxY; i++) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(450);
      const buf = await page.screenshot();
      const meta = await sharp(buf).metadata();
      const band = await sharp(buf)
        .extract({
          left: 0,
          top: Math.round((meta.height || 844) * 0.18),
          width: meta.width || 390,
          height: Math.round((meta.height || 844) * 0.62),
        })
        .toBuffer();
      const st = await sharp(band).stats();
      const lum = st.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
      const sd = st.channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
      // Same heuristic as qa-shots / prompt: mean luminance of centre band > 40 OR stdev > 10
      if (!(lum > 40 || sd > 10)) {
        gaps.push({ y, lum: +lum.toFixed(1), sd: +sd.toFixed(1) });
      }
      if (y >= maxY) break;
      y = Math.min(y + step, maxY);
    }

    expect(gaps, `dark gaps at ${JSON.stringify(gaps)}`).toEqual([]);
  });

  test("reduced motion skips pin/ambient", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      try {
        window.sessionStorage.setItem("kalash-royal-temple-darshan-end", "1");
      } catch {
        /* noop */
      }
    });
    await page.goto("/demo/royal-temple", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);
    await expect(
      page.locator('[data-section="story"], [data-section="events"], [data-section="countdown"]').first(),
    ).toBeVisible({ timeout: 20_000 });
  });
});
