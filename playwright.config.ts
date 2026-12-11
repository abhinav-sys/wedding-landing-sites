import { defineConfig, devices } from "@playwright/test";

const port = process.env.KALASH_PORT || "3000";
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 90_000,
  expect: {
    toHaveScreenshot: {
      // Cinematic scrub + image decode still varies a little across runs.
      maxDiffPixelRatio: 0.12,
      animations: "disabled",
    },
  },
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  webServer: {
    command: "node scripts/serve-prod.mjs",
    url: `${baseURL}/demo/royal-temple`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      KALASH_PORT: port,
      // next start runs NODE_ENV=production; ensure auth boot check passes for visual suite.
      AUTH_SECRET:
        process.env.AUTH_SECRET ||
        "playwright-visual-test-auth-secret-key-32",
    },
  },
  projects: [
    {
      name: "m390",
      testMatch: /tests[\\/]visual[\\/](invite|kernel-smoke)\.spec\.ts/,
      snapshotPathTemplate: "{testDir}/visual/invite.spec.ts-snapshots/{arg}-{projectName}{ext}",
      use: {
        ...devices["Desktop Chrome"],
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        userAgent: devices["iPhone 13"].userAgent,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "d1440",
      testMatch: /tests[\\/]visual[\\/](invite|kernel-smoke)\.spec\.ts/,
      snapshotPathTemplate: "{testDir}/visual/invite.spec.ts-snapshots/{arg}-{projectName}{ext}",
      use: {
        ...devices["Desktop Chrome"],
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "a11y",
      testMatch: /tests[\\/]a11y[\\/]axe\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile-390",
      testMatch: /tests[\\/]visual[\\/]royal-temple.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "desktop-1440",
      testMatch: /tests[\\/]visual[\\/]royal-temple.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
