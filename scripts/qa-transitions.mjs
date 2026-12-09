#!/usr/bin/env node
/**
 * Kalash Gate 3: Envelope Handoff & Scene Transition Continuity (npm run qa:transitions)
 * Captures 150ms frames through envelope open + programmatic scroll (~600 px/s).
 * Fails on plain cream gaps (>40%), opacity pops (>0.35 / 70px), flickers, or ghost overlaps.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { gotoWithRetry, launchBrowser, parseQaArgs, skipEnvelope } from "./qa-lib.mjs";

const { baseUrl, outDir } = parseQaArgs("baseline");

async function framePlainCreamPct(buf) {
  const { data, info } = await sharp(buf).resize(120, 200, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const total = info.width * info.height;
  // Detect flat background pixels: close to modal pixel or flat low local-gradient cream/beige
  const counts = new Map();
  let modeCount = 0;
  for (let i = 0; i < data.length; i += 3) {
    const k = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const n = (counts.get(k) || 0) + 1;
    counts.set(k, n);
    if (n > modeCount) modeCount = n;
  }
  return Number(((modeCount / Math.max(1, total)) * 100).toFixed(1));
}

async function frameDiffPct(bufA, bufB) {
  const [a, b] = await Promise.all([
    sharp(bufA).resize(90, 150, { fit: "fill" }).removeAlpha().raw().toBuffer(),
    sharp(bufB).resize(90, 150, { fit: "fill" }).removeAlpha().raw().toBuffer(),
  ]);
  let diff = 0;
  for (let i = 0; i < a.length; i += 3) {
    const d = (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3;
    if (d > 14) diff++;
  }
  return diff / (90 * 150);
}

async function stitchStrip(frames, outFile, width, height) {
  if (!frames.length) return;
  const cols = Math.min(8, frames.length);
  const rows = Math.ceil(frames.length / cols);
  const cellW = width > 700 ? 280 : 160;
  const cellH = Math.round((cellW * height) / width);
  const comps = await Promise.all(
    frames.map(async (f, i) => ({
      input: await sharp(f.buf).resize(cellW, cellH).toBuffer(),
      left: (i % cols) * cellW,
      top: Math.floor(i / cols) * cellH,
    })),
  );
  await sharp({ create: { width: cols * cellW, height: rows * cellH, channels: 3, background: { r: 28, g: 25, b: 23 } } })
    .composite(comps)
    .jpeg({ quality: 84 })
    .toFile(outFile);
}

async function checkViewport(browser, vp) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dpr,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
  });
  const page = await ctx.newPage();
  const tally = { attempts: 0, status5xx: 0, succeeded: 0, errors: [] };
  const defects = [];

  // 1. Envelope handoff capture (every 150ms for 3.3s)
  const nav1 = await gotoWithRetry(page, `${baseUrl}/demo/royal-temple?replay=1`, tally);
  if (!nav1.ok) throw new Error(`Failed loading ${baseUrl} on ${vp.name}`);
  await page.waitForTimeout(500);

  const envFrames = [];
  const openBtn = page.locator('[data-testid="envelope-open-btn"]');
  if (await openBtn.count()) {
    await openBtn.click();
    for (let i = 0; i < 22; i++) {
      await page.waitForTimeout(150);
      const buf = await page.screenshot({ type: "jpeg", quality: 80 });
      const plainPct = await framePlainCreamPct(buf);
      const tMs = (i + 1) * 150;
      envFrames.push({ tMs, plainPct, buf });
      if (tMs >= 350 && plainPct > 40) {
        defects.push({
          viewport: vp.name,
          transition: "envelope-to-hero",
          type: "plain-cream-frame",
          detail: `t=${tMs}ms plainPct=${plainPct}% (> 40%)`,
        });
      }
    }
    await stitchStrip(
      envFrames,
      path.join(outDir, `strip-envelope-${vp.width}.jpg`),
      vp.width,
      vp.height,
    );
  }

  // 2. Scene transitions (~600 px/s -> ~90px per 150ms step) through pinned scenes + story
  await skipEnvelope(page);
  const sceneFrames = [];
  const docH = await page.evaluate(() => document.documentElement.scrollHeight);
  const scanMax = Math.min(docH - vp.height, Math.round(vp.height * 7));
  let prevLayerOps = null;

  for (let y = 0; y <= scanMax; y += 90) {
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
    await page.waitForTimeout(150);
    const buf = await page.screenshot({ type: "jpeg", quality: 78 });
    const plainPct = await framePlainCreamPct(buf);

    const state = await page.evaluate(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const area = vw * vh;
      const layers = [];
      let idx = 0;
      for (const el of document.querySelectorAll("[data-cinematic-scene] > div, [data-scene] > div")) {
        const r = el.getBoundingClientRect();
        if (r.width * r.height < area * 0.08) continue;
        if (r.bottom < 0 || r.top > vh) continue;
        layers.push({ id: `L${idx++}`, op: Number(getComputedStyle(el).opacity) });
      }
      const unreadyImg = Array.from(document.querySelectorAll("img")).find((img) => {
        const st = getComputedStyle(img);
        if (st.display === "none" || parseFloat(st.opacity) < 0.05) return false;
        const r = img.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return false;
        return !img.complete || img.naturalWidth === 0;
      });
      return {
        layers,
        unreadyImg: unreadyImg ? unreadyImg.currentSrc || unreadyImg.getAttribute("src") : null,
      };
    });

    if (plainPct > 40) {
      defects.push({
        viewport: vp.name,
        transition: "scroll-scenes",
        type: "plain-background-frame",
        detail: `y=${y} plainPct=${plainPct}% (> 40%)`,
      });
    }
    if (state.unreadyImg) {
      defects.push({
        viewport: vp.name,
        transition: "scroll-scenes",
        type: "undecoded-visible-img",
        detail: `y=${y} img=${state.unreadyImg}`,
      });
    }
    if (prevLayerOps && state.layers.length === prevLayerOps.length) {
      for (let k = 0; k < state.layers.length; k++) {
        const delta = Math.abs(state.layers[k].op - prevLayerOps[k].op);
        if (delta > 0.35) {
          defects.push({
            viewport: vp.name,
            transition: "scroll-scenes",
            type: "opacity-pop",
            detail: `y=${y} layer=${state.layers[k].id} delta=${delta.toFixed(2)}`,
          });
        }
      }
    }
    const semiLayers = state.layers.filter((l) => l.op > 0.1 && l.op < 0.9);
    const maxOp = state.layers.reduce((m, l) => Math.max(m, l.op), 0);
    if (semiLayers.length >= 2 && maxOp < 0.92) {
      defects.push({
        viewport: vp.name,
        transition: "scroll-scenes",
        type: "ghost-overlap",
        detail: `y=${y} semi=${semiLayers.length}, maxOp=${maxOp.toFixed(2)}`,
      });
    }

    prevLayerOps = state.layers;
    sceneFrames.push({ y, plainPct, buf });
  }

  // Flicker test (triples A, B, C)
  for (let i = 1; i < sceneFrames.length - 1; i++) {
    const [dAB, dBC, dAC] = await Promise.all([
      frameDiffPct(sceneFrames[i - 1].buf, sceneFrames[i].buf),
      frameDiffPct(sceneFrames[i].buf, sceneFrames[i + 1].buf),
      frameDiffPct(sceneFrames[i - 1].buf, sceneFrames[i + 1].buf),
    ]);
    const minSide = Math.min(dAB, dBC);
    if (minSide > 0.06 && dAC < 0.25 * minSide) {
      defects.push({
        viewport: vp.name,
        transition: "scroll-scenes",
        type: "flicker",
        detail: `y=${sceneFrames[i].y} dAC=${dAC.toFixed(3)} < 0.25*min(${minSide.toFixed(3)})`,
      });
    }
  }

  await stitchStrip(
    sceneFrames.filter((_, i) => i % 2 === 0).slice(0, 24),
    path.join(outDir, `strip-scenes-${vp.width}.jpg`),
    vp.width,
    vp.height,
  );

  await ctx.close();
  return { tally, defects };
}

async function run() {
  const browser = await launchBrowser();
  const allDefects = [];
  const tallies = {};
  try {
    for (const vp of [
      { name: "390x844", width: 390, height: 844, dpr: 3, isMobile: true },
      { name: "1440x900", width: 1440, height: 900, dpr: 1, isMobile: false },
    ]) {
      const r = await checkViewport(browser, vp);
      tallies[vp.name] = r.tally;
      allDefects.push(...r.defects);
    }
  } finally {
    await browser.close();
  }

  const report = { baseUrl, tallies, totalDefects: allDefects.length, defects: allDefects };
  fs.writeFileSync(path.join(outDir, "transitions.json"), JSON.stringify(report, null, 2));
  console.log(`QA-TRANSITIONS: ${allDefects.length} defects`);
  if (allDefects.length > 0) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
