#!/usr/bin/env node
/**
 * Kalash Gate 1: Empty / Flat Frame Detector (npm run qa:empty)
 * 12x20 grid across viewport; cell is flat when luminance stddev < 5.
 * Fails if any sealed or scrolled frame exceeds 35% flat area.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { gotoWithRetry, launchBrowser, parseQaArgs, skipEnvelope } from "./qa-lib.mjs";

const { baseUrl, outDir } = parseQaArgs("baseline");

async function measureFlatGrid(pngBuf) {
  const { data, info } = await sharp(pngBuf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const cols = 12;
  const rows = 20;
  const cellW = Math.floor(w / cols);
  const cellH = Math.floor(h / rows);
  let flatCells = 0;
  const totalCells = cols * rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * cellW;
      const y0 = r * cellH;
      let sum = 0;
      let sumSq = 0;
      let n = 0;
      const stepX = Math.max(1, Math.floor(cellW / 8));
      const stepY = Math.max(1, Math.floor(cellH / 8));
      for (let y = y0; y < y0 + cellH; y += stepY) {
        for (let x = x0; x < x0 + cellW; x += stepX) {
          const p = (y * w + x) * 3;
          const lum = 0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2];
          sum += lum;
          sumSq += lum * lum;
          n++;
        }
      }
      const mean = sum / Math.max(1, n);
      const variance = Math.max(0, sumSq / Math.max(1, n) - mean * mean);
      const sd = Math.sqrt(variance);
      if (sd < 5) flatCells++;
    }
  }
  const flatPct = Number(((flatCells / totalCells) * 100).toFixed(1));
  return { flatCells, totalCells, flatPct };
}

async function scanViewport(browser, { name, width, height, dpr, isMobile }) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    isMobile,
    hasTouch: isMobile,
  });
  const page = await ctx.newPage();
  const tally = { attempts: 0, status5xx: 0, succeeded: 0, errors: [] };
  const frames = [];

  const nav = await gotoWithRetry(page, `${baseUrl}/demo/royal-temple`, tally);
  if (!nav.ok) {
    await ctx.close();
    throw new Error(`Failed to load /demo/royal-temple at ${name}: status=${nav.status}`);
  }
  await page.waitForTimeout(700);

  // 1. Sealed envelope check
  const envBuf = await page.screenshot();
  const envFlat = await measureFlatGrid(envBuf);
  frames.push({
    viewport: name,
    step: "envelope-sealed",
    scrollY: 0,
    ...envFlat,
    fail: envFlat.flatPct > 35,
    buf: envBuf,
  });

  // 2. Skip envelope & scroll 1/3 viewport per step, waiting 850ms each
  await skipEnvelope(page);
  const stepPx = Math.round(height / 3);
  const maxHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const steps = Math.min(96, Math.ceil(maxHeight / stepPx) + 2);

  for (let i = 0; i < steps; i++) {
    const y = i * stepPx;
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
    await page.waitForTimeout(850);
    const curY = await page.evaluate(() => Math.round(window.scrollY));
    const buf = await page.screenshot();
    const m = await measureFlatGrid(buf);
    frames.push({
      viewport: name,
      step: i,
      scrollY: curY,
      ...m,
      fail: m.flatPct > 35,
      buf,
    });
    const atBottom = await page.evaluate(
      () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4,
    );
    if (atBottom) break;
  }

  await ctx.close();
  return { tally, frames };
}

async function run() {
  const browser = await launchBrowser();
  const allFrames = [];
  const tallies = {};

  try {
    for (const vp of [
      { name: "390x844", width: 390, height: 844, dpr: 3, isMobile: true },
      { name: "1440x900", width: 1440, height: 900, dpr: 1, isMobile: false },
    ]) {
      const res = await scanViewport(browser, vp);
      tallies[vp.name] = res.tally;
      allFrames.push(...res.frames);
    }
  } finally {
    await browser.close();
  }

  // Write contact sheet for failing frames (or sample frames if passing)
  const failing = allFrames.filter((f) => f.fail);
  const sheetList = (failing.length ? failing : allFrames.filter((_, i) => i % 4 === 0)).slice(0, 36);
  const tileW = 280;
  const tileH = 380;
  const cols = 6;
  const rows = Math.max(1, Math.ceil(sheetList.length / cols));
  const comps = [];
  for (let i = 0; i < sheetList.length; i++) {
    const f = sheetList[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const thumb = await sharp(f.buf).resize(tileW - 16, tileH - 36, { fit: "contain", background: "#FBF8F3" }).toBuffer();
    const lbl = `${f.viewport} ${f.step} y=${f.scrollY} ${f.flatPct}%`;
    const color = f.fail ? "#DC2626" : "#15803D";
    comps.push({
      input: Buffer.from(`<svg width="${tileW}" height="${tileH}"><rect width="${tileW}" height="${tileH}" fill="#fff"/><text x="8" y="18" font-family="sans-serif" font-size="11" font-weight="bold" fill="${color}">${lbl}</text><rect x="2" y="22" width="${tileW - 4}" height="${tileH - 24}" fill="none" stroke="${color}" stroke-width="2"/></svg>`),
      left: col * tileW,
      top: row * tileH,
    });
    comps.push({ input: thumb, left: col * tileW + 8, top: row * tileH + 26 });
  }
  await sharp({ create: { width: cols * tileW, height: rows * tileH, channels: 3, background: { r: 245, g: 240, b: 234 } } })
    .composite(comps)
    .jpeg({ quality: 82 })
    .toFile(path.join(outDir, "emptiness-sheet.jpg"));

  const report = {
    baseUrl,
    tallies,
    totalFrames: allFrames.length,
    failCount: failing.length,
    failures: failing.map(({ buf: _b, ...rest }) => rest),
    frames: allFrames.map(({ buf: _b, ...rest }) => rest),
  };
  fs.writeFileSync(path.join(outDir, "emptiness.json"), JSON.stringify(report, null, 2));
  console.log(`QA-EMPTY: ${failing.length}/${allFrames.length} frames > 35% flat`);
  if (failing.length > 0) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
