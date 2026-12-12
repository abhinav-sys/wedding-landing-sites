import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

function formatViolations(
  violations: Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"],
) {
  return violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    description: v.description,
    nodes: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
  }));
}

async function assertNoSeriousOrCritical(
  page: import("@playwright/test").Page,
  label: string,
) {
  const results = await new AxeBuilder({ page }).analyze();
  const bad = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(
    bad,
    `${label} has serious/critical axe violations:\n${JSON.stringify(formatViolations(bad), null, 2)}`,
  ).toEqual([]);
}

test.describe("accessibility (axe)", () => {
  test("invite page (after envelope open) has no serious or critical violations", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      try {
        window.sessionStorage.removeItem("kalash-royal-temple-darshan-end");
      } catch {
        /* noop */
      }
    });
    await page.goto("/demo/royal-temple", { waitUntil: "domcontentloaded" });

    const skip = page.getByRole("button", { name: "Skip" });
    const tap = page.getByRole("button", { name: /Tap to receive the blessing/i });
    try {
      await skip.waitFor({ state: "visible", timeout: 4_000 });
      await skip.click();
      const overlay = page.locator('[data-envelope-overlay="1"]');
      if (await overlay.isVisible().catch(() => false)) {
        await page.waitForTimeout(400);
        if (await skip.isVisible().catch(() => false)) {
          await skip.click();
        }
      }
      await overlay.waitFor({ state: "detached", timeout: 10_000 }).catch(() => undefined);
    } catch {
      if (await tap.isVisible().catch(() => false)) {
        await tap.click();
        await page.waitForTimeout(900);
        if (await skip.isVisible().catch(() => false)) await skip.click();
      }
    }

    await page.waitForSelector('[data-cinematic-scene="approach"]', {
      timeout: 30_000,
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await assertNoSeriousOrCritical(page, "/demo/royal-temple");
  });

  for (const id of ["peacock-garden", "rajasthani-palace", "anand-karaj"] as const) {
    test(`kernel template ${id} has no serious or critical violations`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.addInitScript((key) => {
        try {
          window.sessionStorage.setItem(key, "1");
        } catch {
          /* noop */
        }
      }, id === "peacock-garden" ? "pg-gate-open" : `${id}-gate-open`);
      await page.goto(`/demo/${id}`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("[data-kernel]", { timeout: 30_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      await assertNoSeriousOrCritical(page, `/demo/${id}`);
    });
  }

  test("landing page has no serious or critical violations", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await assertNoSeriousOrCritical(page, "/");
  });

  test("login page has no serious or critical violations", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await assertNoSeriousOrCritical(page, "/login");
  });

  test("dashboard (logged-out view) has no serious or critical violations", async ({
    page,
  }) => {
    await page.goto("/dashboard", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await assertNoSeriousOrCritical(page, "/dashboard");
  });
});
