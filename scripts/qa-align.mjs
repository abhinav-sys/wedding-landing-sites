#!/usr/bin/env node
/**
 * Kalash Gate 2: Alignment, Gutters, Protected Art & Title Rules (npm run qa:align)
 * Checks viewports: 390x844, 1440x900, 360x800, 768x1024, 1280x720, 1920x1080.
 * Writes align.json with violations and fails if any alignment violation exists.
 */
import fs from "node:fs";
import path from "node:path";
import { gotoWithRetry, launchBrowser, parseQaArgs, skipEnvelope } from "./qa-lib.mjs";

const { baseUrl, outDir } = parseQaArgs("baseline");

const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844, dpr: 3, isMobile: true, gutterMin: 20 },
  { name: "1440x900", width: 1440, height: 900, dpr: 1, isMobile: false, gutterMin: 48 },
  { name: "360x800", width: 360, height: 800, dpr: 2, isMobile: true, gutterMin: 20 },
  { name: "768x1024", width: 768, height: 1024, dpr: 2, isMobile: false, gutterMin: 32 },
  { name: "1280x720", width: 1280, height: 720, dpr: 1, isMobile: false, gutterMin: 48 },
  { name: "1920x1080", width: 1920, height: 1080, dpr: 1, isMobile: false, gutterMin: 48 },
];

async function auditViewport(browser, vp) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dpr,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
  });
  const page = await ctx.newPage();
  const tally = { attempts: 0, status5xx: 0, succeeded: 0, errors: [] };
  const violations = [];

  const nav = await gotoWithRetry(page, `${baseUrl}/demo/royal-temple`, tally);
  if (!nav.ok) {
    await ctx.close();
    throw new Error(`Failed loading ${baseUrl} on ${vp.name}`);
  }
  await skipEnvelope(page);

  const stepPx = Math.round(vp.height / 6);
  const docH = await page.evaluate(() => document.documentElement.scrollHeight);
  const steps = Math.min(90, Math.ceil(docH / stepPx) + 1);

  const seenKeys = new Set();
  const pushV = (rule, detail) => {
    const key = `${vp.name}:${rule}:${detail.selector}:${detail.reason}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    violations.push({ viewport: vp.name, rule, ...detail });
  };

  for (let i = 0; i < steps; i++) {
    const y = i * stepPx;
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
    await page.waitForTimeout(180);

    const res = await page.evaluate(
      ({ gutterMin, vpW, vpH }) => {
        const out = [];
        const header = document.querySelector("header");
        const headerRect = header ? header.getBoundingClientRect() : null;
        const demoBar = document.querySelector('[data-demo-bar], a[href="/templates"]');
        const demoRect =
          demoBar && getComputedStyle(demoBar).position === "fixed"
            ? demoBar.getBoundingClientRect()
            : null;

        const selectorOf = (el) => {
          const sec = el.closest("[data-section], [data-cinematic-scene], [data-scene]");
          const secTag =
            sec?.getAttribute("data-section") ||
            sec?.getAttribute("data-cinematic-scene") ||
            sec?.getAttribute("data-scene") ||
            "root";
          return `${secTag} > ${el.tagName.toLowerCase()}${(el.textContent || "").trim().slice(0, 20)}`;
        };

        // Check visible headings, paragraphs, buttons, blocks
        const nodes = Array.from(
          document.querySelectorAll("h1, h2, h3, p, button, [data-rt-block]"),
        );
        const bySectionLefts = new Map();

        for (const el of nodes) {
          const st = getComputedStyle(el);
          if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) < 0.25) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 12 || r.height < 10) continue;
          if (r.bottom < 0 || r.top > vpH) continue;
          if (el.closest("header, [data-demo-bar]")) continue;

          // Ignore chrome floating buttons at bottom
          if (st.position === "fixed") continue;

          const container = el.closest(".rt-container, .rt-container--narrow");
          const cRect = container ? container.getBoundingClientRect() : { left: 0, right: vpW, width: vpW };

          // (d) Safe area intersection vs fixed header / demo bar
          if (headerRect && r.top < headerRect.bottom - 2 && r.bottom > headerRect.top + 2) {
            out.push({
              rule: "d-safe-area",
              selector: selectorOf(el),
              reason: `Intersects header (top=${Math.round(r.top)} < headerBottom=${Math.round(headerRect.bottom)})`,
            });
          }
          if (demoRect && r.top < demoRect.bottom - 2 && r.bottom > demoRect.top + 2) {
            out.push({
              rule: "d-demo-bar",
              selector: selectorOf(el),
              reason: `Intersects demo bar (top=${Math.round(r.top)} < demoBottom=${Math.round(demoRect.bottom)})`,
            });
          }

          // (a) Centered block check when centered via text-center
          if (st.textAlign === "center" && !el.closest(".rt-card")) {
            const cCenter = cRect.left + cRect.width / 2;
            const bCenter = r.left + r.width / 2;
            const diff = Math.abs(bCenter - cCenter);
            if (diff > 4 && r.width < cRect.width - 10) {
              out.push({
                rule: "a-centered",
                selector: selectorOf(el),
                reason: `Center offset ${diff.toFixed(1)}px (block=${Math.round(bCenter)}, container=${Math.round(cCenter)})`,
              });
            }
          }

          // Track left-aligned edges per section (outside cards)
          if (st.textAlign === "left" && !el.closest(".rt-card")) {
            const sec = el.closest("[data-section]");
            if (sec) {
              const sid = sec.getAttribute("data-section") || "sec";
              if (!bySectionLefts.has(sid)) bySectionLefts.set(sid, new Set());
              bySectionLefts.get(sid).add(Math.round(r.left));
            }
          }

          // (f) Heading line count <= 3 and >= 2 words on last line (when multi-line)
          if (/^H[1-3]$/.test(el.tagName)) {
            const fs = parseFloat(st.fontSize) || 16;
            const lh = parseFloat(st.lineHeight) || fs * 1.15;
            const lines = Math.round(r.height / lh);
            if (lines > 3) {
              out.push({
                rule: "f-title-lines",
                selector: selectorOf(el),
                reason: `${lines} lines (> 3)`,
              });
            }
            if (lines >= 2) {
              const txt = (el.textContent || "").trim().replace(/\s+/g, " ");
              const words = txt.split(" ");
              if (words.length >= 3 && el.firstChild?.nodeType === 3) {
                try {
                  const range = document.createRange();
                  let prevTop = -1;
                  let lineWords = 0;
                  let pos = 0;
                  for (const w of words) {
                    const idx = txt.indexOf(w, pos);
                    if (idx < 0) continue;
                    pos = idx + w.length;
                    range.setStart(el.firstChild, Math.min(idx, el.firstChild.length));
                    range.setEnd(el.firstChild, Math.min(pos, el.firstChild.length));
                    const wr = range.getBoundingClientRect();
                    if (prevTop < 0 || Math.abs(wr.top - prevTop) <= 4) {
                      lineWords++;
                      prevTop = wr.top;
                    } else {
                      prevTop = wr.top;
                      lineWords = 1;
                    }
                  }
                  if (lineWords === 1) {
                    out.push({
                      rule: "f-title-orphan-word",
                      selector: selectorOf(el),
                      reason: `Last line has 1 orphan word: "${words[words.length - 1]}"`,
                    });
                  }
                } catch {
                  /* ignore mixed child nodes */
                }
              }
            }
          }
        }

        // (c) Container gutters equal ±2px and >= gutterMin
        for (const c of document.querySelectorAll(".rt-container, .rt-container--narrow")) {
          const r = c.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vpH || r.width < 10) continue;
          const leftG = r.left;
          const rightG = vpW - r.right;
          const st = getComputedStyle(c);
          const padL = parseFloat(st.paddingLeft) || 0;
          const padR = parseFloat(st.paddingRight) || 0;
          if (Math.abs(leftG - rightG) > 3) {
            out.push({
              rule: "c-equal-margins",
              selector: c.className,
              reason: `Margins differ: left=${Math.round(leftG)}, right=${Math.round(rightG)}`,
            });
          }
          if (padL < gutterMin - 1 || padR < gutterMin - 1) {
            out.push({
              rule: "c-gutter-min",
              selector: c.className,
              reason: `Padding ${Math.round(padL)}/${Math.round(padR)} < gutter ${gutterMin}`,
            });
          }
        }

        // (e) Protected art rects on scenes (passed as data-protected-rects JSON if present)
        for (const sc of document.querySelectorAll("[data-protected-rects]")) {
          const scRect = sc.getBoundingClientRect();
          if (scRect.bottom < 0 || scRect.top > vpH) continue;
          try {
            const rects = JSON.parse(sc.getAttribute("data-protected-rects") || "[]");
            for (const pr of rects) {
              const px = {
                left: scRect.left + (pr.x / 100) * scRect.width,
                top: scRect.top + (pr.y / 100) * scRect.height,
                right: scRect.left + ((pr.x + pr.w) / 100) * scRect.width,
                bottom: scRect.top + ((pr.y + pr.h) / 100) * scRect.height,
              };
              const txtNodes = Array.from(sc.querySelectorAll("h1, h2, h3, p, a, button"));
              for (const tn of txtNodes) {
                const st = getComputedStyle(tn);
                if (st.display === "none" || parseFloat(st.opacity) < 0.25) continue;
                const tr = tn.getBoundingClientRect();
                if (tr.right > px.left && tr.left < px.right && tr.bottom > px.top && tr.top < px.bottom) {
                  out.push({
                    rule: "e-protected-art",
                    selector: selectorOf(tn),
                    reason: `Overlaps protected art "${pr.label || "art"}"`,
                  });
                }
              }
            }
          } catch {
            /* ignore malformed rect attr */
          }
        }

        // (b) Check > 2 distinct left edges in one section
        for (const [sid, set] of bySectionLefts.entries()) {
          const sorted = Array.from(set).sort((a, b) => a - b);
          const collapsed = [];
          for (const v of sorted) {
            if (!collapsed.length || v - collapsed[collapsed.length - 1] > 2) collapsed.push(v);
          }
          if (collapsed.length > 2) {
            out.push({
              rule: "b-left-edges",
              selector: `[data-section="${sid}"]`,
              reason: `>2 left edges: ${collapsed.join(", ")}`,
            });
          }
        }

        return out;
      },
      { gutterMin: vp.gutterMin, vpW: vp.width, vpH: vp.height },
    );

    for (const v of res) pushV(v.rule, v);
    const atEnd = await page.evaluate(
      () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4,
    );
    if (atEnd) break;
  }

  await ctx.close();
  return { tally, violations };
}

async function run() {
  const browser = await launchBrowser();
  const allViolations = [];
  const tallies = {};
  try {
    for (const vp of VIEWPORTS) {
      const { tally, violations } = await auditViewport(browser, vp);
      tallies[vp.name] = tally;
      allViolations.push(...violations);
    }
  } finally {
    await browser.close();
  }

  const report = {
    baseUrl,
    tallies,
    totalViolations: allViolations.length,
    violations: allViolations,
  };
  fs.writeFileSync(path.join(outDir, "align.json"), JSON.stringify(report, null, 2));
  console.log(`QA-ALIGN: ${allViolations.length} violations across ${VIEWPORTS.length} viewports`);
  if (allViolations.length > 0) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
