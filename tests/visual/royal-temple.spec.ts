import { expect, test, type Page } from "@playwright/test";

async function dismissLoader(page: Page) {
  await page.addInitScript(() => {
    try {
      window.sessionStorage.removeItem("kalash-royal-temple-darshan-end");
    } catch {
      /* private mode */
    }
  });
  await page.goto("/demo/royal-temple", { waitUntil: "domcontentloaded" });

  const skip = page.getByRole("button", { name: "Skip" });
  const tap = page.getByRole("button", { name: /Tap to receive the blessing/i });
  try {
    await skip.waitFor({ state: "visible", timeout: 3_000 });
    await skip.click();
  } catch {
    if (await tap.isVisible().catch(() => false)) {
      await tap.click();
      await page.waitForTimeout(1000);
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
  test("intro shows M00 loader idle plate", async ({ page }) => {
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
    await expect(page.getByText(/आपको सादर आमंत्रण/)).toBeVisible();
  });

  test("approach / invitation / celebrations / mandap / pond at viewport", async ({
    page,
  }, testInfo) => {
    test.setTimeout(180_000);
    await dismissLoader(page);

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
      await expect(scene).toHaveScreenshot(`${id}-${testInfo.project.name}.png`, {
        maxDiffPixelRatio: 0.28,
        timeout: 15_000,
      });
    }

    await settleScene(page, "mandap");
    await expect(page.getByText("Saat Phere")).toBeVisible();

    await settleScene(page, "lotus-pond");
    await expect(page.getByText(/Will you bless us/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /RSVP/i }).first()).toBeVisible();
  });

  test("rendered page never shows raw rt.* i18n keys", async ({ page }) => {
    test.setTimeout(90_000);
    await dismissLoader(page);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(800);
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/\brt\.[a-z0-9.]+/i);
  });
});
