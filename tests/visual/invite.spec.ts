import { expect, test, type Page } from "@playwright/test";

const SCENES = [
  "approach",
  "invitation",
  "celebrations",
  "mandap",
  "lotus-pond",
] as const;

const SECTIONS = [
  "events",
  "countdown",
  "gallery",
  "rsvp",
  "footer",
] as const;

async function openEnvelope(page: Page) {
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
    await skip.waitFor({ state: "visible", timeout: 4_000 });
    await skip.click();
    // Retry once if the first click landed before React hydration attached handlers.
    const overlay = page.locator('[data-envelope-overlay="1"]');
    if (await overlay.isVisible().catch(() => false)) {
      await page.waitForTimeout(400);
      if (await skip.isVisible().catch(() => false)) {
        await skip.click();
      }
    }
  } catch {
    if (await tap.isVisible().catch(() => false)) {
      await tap.click();
      await page.waitForTimeout(900);
      if (await skip.isVisible().catch(() => false)) {
        await skip.click();
      }
    }
  }

  await page.waitForSelector('[data-envelope-overlay="1"]', {
    state: "detached",
    timeout: 20_000,
  }).catch(() => {});
  await page.waitForSelector('[data-cinematic-scene="approach"]', {
    timeout: 30_000,
  });
  await page.waitForSelector('[data-cinematic-scene="invitation"]', {
    state: "attached",
    timeout: 20_000,
  });
  await page.locator('[data-cinematic-scene="approach"] img').first().waitFor({
    state: "visible",
    timeout: 20_000,
  });
  await waitForSettle(page);
}

async function waitForSettle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  await page.waitForTimeout(750);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("scroll"));
  });
  await page.waitForTimeout(350);
}

async function scrollToSelector(page: Page, selector: string, offsetRatio = 0.25) {
  await page.evaluate(
    ({ sel, ratio }) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`Missing element for selector: ${sel}`);
      const top = el.getBoundingClientRect().top + window.scrollY;
      const y = Math.max(0, top + (ratio > 0 ? window.innerHeight * ratio : 0));
      window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
    },
    { sel: selector, ratio: offsetRatio },
  );
  await waitForSettle(page);
}

test("invite scenes and sections visual regression", async ({ page }) => {
  test.setTimeout(180_000);
  await openEnvelope(page);

  for (const id of SCENES) {
    const selector = `[data-scene="${id}"], [data-cinematic-scene="${id}"]`;
    await scrollToSelector(page, selector, 0.55);
    await expect(page).toHaveScreenshot(`scene-${id}.png`, {
      maxDiffPixelRatio: 0.01,
      animations: "disabled",
    });
  }

  for (const sec of SECTIONS) {
    const selector = `[data-section="${sec}"]`;
    await scrollToSelector(page, selector, 0);
    await expect(page).toHaveScreenshot(`section-${sec}.png`, {
      maxDiffPixelRatio: 0.01,
      animations: "disabled",
      mask: sec === "countdown" ? [page.locator('[data-section="countdown"] .tabular-nums')] : [],
    });
  }
});
