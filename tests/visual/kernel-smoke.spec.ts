import { expect, test } from "@playwright/test";

const KERNEL_IDS = [
  "peacock-garden",
  "rajasthani-palace",
  "anand-karaj",
  "kerala-temple",
  "mughal-marble",
  "lotus-pond",
  "minimal-floral",
  "sindoor-maroon",
] as const;

/**
 * Smoke visual: kernel templates render hero after gate skip (sessionStorage).
 * Full pixel baselines stay on royal-temple invite.spec.ts.
 */
test.describe("kernel templates smoke", () => {
  for (const id of KERNEL_IDS) {
    test(`${id} opens to hero`, async ({ page }) => {
      test.setTimeout(60_000);
      const storageKey = id === "peacock-garden" ? "pg-gate-open" : `${id}-gate-open`;
      await page.addInitScript((key) => {
        try {
          window.sessionStorage.setItem(key, "1");
        } catch {
          /* private mode */
        }
      }, storageKey);
      await page.goto(`/demo/${id}`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-kernel]")).toBeVisible({ timeout: 30_000 });
      await expect(page.locator('[data-section="hero"]')).toBeVisible();
      const overflowX = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflowX).toBeLessThanOrEqual(1);
    });
  }
});
