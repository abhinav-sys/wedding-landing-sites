import { expect, test, type Page } from "@playwright/test";

async function gotoDemo(page: Page) {
  await page.goto("/demo/royal-temple", { waitUntil: "domcontentloaded" });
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

test.describe("royal-temple cinematic scenes 2-4", () => {
  test("approach / invitation / celebrations at viewport", async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await gotoDemo(page);

    for (const id of ["approach", "invitation", "celebrations"] as const) {
      await settleScene(page, id);
      const scene = page.locator(`[data-cinematic-scene="${id}"]`);
      await expect(scene).toBeVisible();
      // Soft pixel compare — cinematic scrub still has minor decode variance.
      await expect(scene).toHaveScreenshot(`${id}-${testInfo.project.name}.png`, {
        maxDiffPixelRatio: 0.25,
        timeout: 15_000,
      });
    }

    await settleScene(page, "celebrations-panel");
    await expect(page.locator('[data-cinematic-scene="celebrations-panel"]')).toBeVisible();
    await expect(
      page.locator('[data-cinematic-scene="celebrations-panel"] button').first(),
    ).toBeVisible();
  });
});
