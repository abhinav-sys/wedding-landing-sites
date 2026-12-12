#!/usr/bin/env node
/**
 * Kalash Gate 4: Typography & Spacing Token Audit (npm run qa:type)
 * Checks every visible text node fontSize and consecutive vertical gap against Item 1 tables.
 */
import fs from "node:fs";
import path from "node:path";
import { gotoWithRetry, launchBrowser, parseQaArgs, skipEnvelope } from "./qa-lib.mjs";

const { baseUrl, outDir } = parseQaArgs("baseline");

const ALLOWED_FONT_SIZES = {
  "390x844": [13, 16, 20, 28, 36, 48, 56],
  "768x1024": [14, 17, 22, 32, 48, 64, 80],
  "1440x900": [14, 18, 24, 36, 56, 64, 80, 104],
};
const ALLOWED_GAPS = [4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 96, 128];

async function checkBreakpoint(browser, vp) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dpr,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
  });
  const page = await ctx.newPage();
  const tally = { attempts: 0, status5xx: 0, succeeded: 0, errors: [] };
  const nav = await gotoWithRetry(page, `${baseUrl}/demo/royal-temple`, tally);
  if (!nav.ok) throw new Error(`Failed loading ${baseUrl} on ${vp.name}`);
  await skipEnvelope(page);

  const allowedSizes = ALLOWED_FONT_SIZES[vp.name];
  const violations = await page.evaluate(
    ({ allowedSizes: sizes, allowedGaps: gaps, vpName }) => {
      const out = [];
      const seen = new Set();
      const els = Array.from(document.querySelectorAll("h1, h2, h3, h4, p, a, button, label, span, li"));
      for (const el of els) {
        const st = getComputedStyle(el);
        if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) < 0.25) continue;
        if (el.closest("[data-card-scale=\"cqw\"], header, [data-demo-bar]")) continue;
        const hasOwnText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || "").trim().length > 0);
        if (!hasOwnText) continue;

        const fs = Math.round(parseFloat(st.fontSize) || 0);
        if (fs < 13 || !sizes.some((s) => Math.abs(s - fs) <= 1)) {
          const k = `${el.tagName}:${fs}`;
          if (!seen.has(k)) {
            seen.add(k);
            out.push({
              viewport: vpName,
              kind: "font-size",
              tag: el.tagName,
              actualPx: fs,
              sampleText: (el.textContent || "").trim().slice(0, 32),
            });
          }
        }
      }

      // Check vertical gaps between consecutive siblings inside sections
      for (const sec of document.querySelectorAll("[data-section], .rt-head")) {
        const children = Array.from(sec.children).filter((c) => getComputedStyle(c).display !== "none");
        for (let i = 0; i < children.length - 1; i++) {
          const r1 = children[i].getBoundingClientRect();
          const r2 = children[i + 1].getBoundingClientRect();
          const gap = Math.round(r2.top - r1.bottom);
          if (gap >= 2 && gap <= 140 && !gaps.some((g) => Math.abs(g - gap) <= 2)) {
            const gk = `gap:${sec.getAttribute("data-section") || sec.className}:${gap}`;
            if (!seen.has(gk)) {
              seen.add(gk);
              out.push({
                viewport: vpName,
                kind: "gap",
                section: sec.getAttribute("data-section") || sec.className,
                actualPx: gap,
              });
            }
          }
        }
      }
      return out;
    },
    { allowedSizes, allowedGAPS: ALLOWED_GAPS, allowedGaps: ALLOWED_GAPS, vpName: vp.name },
  );

  await ctx.close();
  return { tally, violations };
}

async function run() {
  const browser = await launchBrowser();
  const allViolations = [];
  const tallies = {};
  try {
    for (const vp of [
      { name: "390x844", width: 390, height: 844, dpr: 3, isMobile: true },
      { name: "768x1024", width: 768, height: 1024, dpr: 2, isMobile: false },
      { name: "1440x900", width: 1440, height: 900, dpr: 1, isMobile: false },
    ]) {
      const r = await checkBreakpoint(browser, vp);
      tallies[vp.name] = r.tally;
      allViolations.push(...r.violations);
    }
  } finally {
    await browser.close();
  }

  const report = { baseUrl, tallies, totalViolations: allViolations.length, violations: allViolations };
  fs.writeFileSync(path.join(outDir, "type.json"), JSON.stringify(report, null, 2));
  console.log(`QA-TYPE: ${allViolations.length} violations`);
  if (allViolations.length > 0) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
