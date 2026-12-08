import { expect, test, type Page } from "@playwright/test";

async function dismissDarshan(page: Page) {
  await page.addInitScript(() => {
    try {
      window.sessionStorage.removeItem("kalash-royal-temple-darshan-end");
    } catch {
      /* private mode */
    }
  });
  await page.goto("/demo/royal-temple", { waitUntil: "domcontentloaded" });

  // Prefer Skip so tests don't wait for the full intro sequence.
  const skip = page.getByRole("button", { name: "Skip" });
  const tap = page.getByRole("button", { name: /Tap to receive the blessing/i });
  try {
    await skip.waitFor({ state: "visible", timeout: 3_000 });
    await skip.click();
  } catch {
    if (await tap.isVisible().catch(() => false)) {
      await tap.click();
      await page.waitForTimeout(500);
      if (await skip.isVisible().catch(() => false)) await skip.click();
    }
  }

  await page.waitForSelector('[data-cinematic-scene="approach"]', {
    timeout: 30_000,
  });
  await page.locator('[data-cinematic-scene="approach"] img').first().waitFor({
    state: "visible",
    timeout: 20_000,
  });
  await page.waitForTimeout(600);
}

/** Scroll so the scene is pinned and roughly mid-scrub. */
async function settleScene(page: Page, id: string) {
  await page.evaluate((sceneId) => {
    const el = document.querySelector(`[data-cinematic-scene="${sceneId}"]`);
    if (!el) throw new Error(`Missing scene ${sceneId}`);
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = Math.max(0, top + window.innerHeight * 0.55);
    window.scrollTo(0, y);
  }, id);
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("scroll"));
  });
  await page.waitForTimeout(400);
}

test.describe("royal-temple cinematic scenes", () => {
  test("intro shows Darshan idle plate", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        window.sessionStorage.removeItem("kalash-royal-temple-darshan-end");
      } catch {
        /* noop */
      }
    });
    await page.goto("/demo/royal-temple", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("button", { name: /Tap to receive the blessing/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("आप को सादर आमंत्रण")).toBeVisible();
  });

  test("approach / invitation / celebrations / mandap / pond at viewport", async ({
    page,
  }, testInfo) => {
    test.setTimeout(180_000);
    await dismissDarshan(page);

    for (const id of [
      "approach",
      "invitation",
      "celebrations",
      "mandap",
      "lotus-pond",
    ] as const) {
      await settleScene(page, id);
      const scene = page.locator(`[data-cinematic-scene="${id}"]`);
      await expect(scene).toBeVisible();
      // Soft pixel compare — cinematic scrub still has minor decode variance.
      await expect(scene).toHaveScreenshot(`${id}-${testInfo.project.name}.png`, {
        maxDiffPixelRatio: 0.28,
        timeout: 15_000,
      });
    }

    await settleScene(page, "celebrations-panel");
    await expect(page.locator('[data-cinematic-scene="celebrations-panel"]')).toBeVisible();
    await expect(
      page.locator('[data-cinematic-scene="celebrations-panel"] button').first(),
    ).toBeVisible();

    await settleScene(page, "mandap");
    await expect(page.getByText("Saat Phere")).toBeVisible();

    await settleScene(page, "lotus-pond");
    await expect(page.getByText("Will you bless us?")).toBeVisible();
    await expect(page.getByRole("link", { name: /RSVP/i }).first()).toBeVisible();
  });
});
