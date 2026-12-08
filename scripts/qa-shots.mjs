#!/usr/bin/env node
// Usage: node scripts/qa-shots.mjs <url> <outDir> [--skip="Skip"] [--step=0.85] [--px=5] [--flat-max=0.60]
// Scrolls the page at 390x844 (mobile) and 1440x900 (desktop), screenshots every step into <outDir>/{m,d}-NNN.png,
// flags "dark gap" frames (near-uniform dark frame) and optional >60% flat-colour frames (when --px or --flat-max is set),
// writes <outDir>/report.json and <outDir>/sheet-{m,d}.jpg.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const pos = args.filter((a) => !a.startsWith("--"));
const url = pos[0] || `http://127.0.0.1:${process.env.KALASH_PORT || 3000}/demo/royal-temple`;
const out = pos[1] || "qa-out/shots";
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || "").split("=")[1] ?? d;
const SKIP = opt("skip", "Skip");
const STEP = parseFloat(opt("step", "0.85"));
const FINE_PX = parseInt(opt("px", "0"), 10);
const FLAT_MAX = parseFloat(opt("flat-max", FINE_PX > 0 ? "0.60" : "1"));
fs.mkdirSync(out, { recursive: true });

async function analyzeBand(buf) {
  const meta = await sharp(buf).metadata();
  const band = await sharp(buf)
    .extract({
      left: 0,
      top: Math.round(meta.height * 0.18),
      width: meta.width,
      height: Math.round(meta.height * 0.62),
    })
    .toBuffer();
  const st = await sharp(band).stats();
  const lum = st.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
  const sd = st.channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
  const gap = sd < 10 && lum < 70;
  let flatRatio = 0;
  if (FLAT_MAX < 1) {
    const { data, info } = await sharp(band)
      .resize(160, 100, { fit: "fill" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const counts = new Map();
    const total = info.width * info.height;
    let maxCount = 0;
    for (let p = 0; p < data.length; p += 3) {
      const key = ((data[p] >> 3) << 10) | ((data[p + 1] >> 3) << 5) | (data[p + 2] >> 3);
      const next = (counts.get(key) || 0) + 1;
      counts.set(key, next);
      if (next > maxCount) maxCount = next;
    }
    flatRatio = maxCount / Math.max(1, total);
  }
  const isFlatBlank = FLAT_MAX < 1 && flatRatio > FLAT_MAX && sd < 22;
  return { lum: +lum.toFixed(1), sd: +sd.toFixed(1), gap, flatRatio: +flatRatio.toFixed(3), isFlatBlank };
}

const VPS = [
  { key: "m", w: 390, h: 844, mobile: true },
  { key: "d", w: 1440, h: 900, mobile: false },
];
const report = { url, viewports: {}, gaps: [], flatFrames: [] };
const browser = await chromium.launch();

for (const vp of VPS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForTimeout(3500);
  try {
    const skip = page.getByRole("button", { name: new RegExp(`^${SKIP}$`, "i") });
    if (await skip.isVisible({ timeout: 800 })) await skip.click();
  } catch {}
  await page.waitForTimeout(1500);

  const frames = [];
  let y = 0;
  for (let i = 0; i < 90; i++) {
    const file = path.join(out, `${vp.key}-${String(i).padStart(3, "0")}.png`);
    const buf = await page.screenshot({ path: file });
    const stats = await analyzeBand(buf);
    const scrollY = await page.evaluate(() => Math.round(window.scrollY));
    frames.push({ i, file, scrollY, ...stats });
    if (stats.gap) report.gaps.push({ viewport: vp.key, frame: i, scrollY, ...stats });
    if (stats.isFlatBlank) {
      report.flatFrames.push({ viewport: vp.key, frame: i, scrollY, ...stats });
    }
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    if (y >= h - vp.h - 2) break;
    const target = Math.min(y + Math.round(vp.h * STEP), h - vp.h);
    const from = y;
    for (let s = 1; s <= 8; s++) {
      await page.evaluate((v) => window.scrollTo(0, v), Math.round(from + ((target - from) * s) / 8));
      await page.waitForTimeout(90);
    }
    y = target;
    await page.waitForTimeout(700);
  }

  // Optional 5px-step fine scroll audit for seam/flat-colour detection (middle-band JPEG clip for speed).
  if (FINE_PX > 0) {
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    const maxY = Math.max(0, h - vp.h);
    const clip = {
      x: 0,
      y: Math.round(vp.h * 0.18),
      width: vp.w,
      height: Math.round(vp.h * 0.62),
    };
    let fineChecked = 0;
    const fineLimit = Math.min(maxY, 12000);
    for (let fy = 0; fy <= fineLimit; fy += FINE_PX) {
      await page.evaluate((v) => {
        window.scrollTo(0, v);
        return new Promise((r) => requestAnimationFrame(() => r()));
      }, fy);
      const buf = await page.screenshot({ type: "jpeg", quality: 45, clip });
      const st = await sharp(buf).stats();
      const lum = st.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
      const sd = st.channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
      const gap = sd < 10 && lum < 70;
      const { data, info } = await sharp(buf)
        .resize(160, 100, { fit: "fill" })
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const counts = new Map();
      const total = info.width * info.height;
      let maxCount = 0;
      for (let p = 0; p < data.length; p += 3) {
        const key = ((data[p] >> 3) << 10) | ((data[p + 1] >> 3) << 5) | (data[p + 2] >> 3);
        const next = (counts.get(key) || 0) + 1;
        counts.set(key, next);
        if (next > maxCount) maxCount = next;
      }
      const flatRatio = +(maxCount / Math.max(1, total)).toFixed(3);
      fineChecked += 1;
      if (gap) {
        report.gaps.push({ viewport: vp.key, fineScrollY: fy, lum: +lum.toFixed(1), sd: +sd.toFixed(1), gap, flatRatio });
      }
      if (flatRatio > FLAT_MAX && sd < 22) {
        const failFile = path.join(out, `${vp.key}-flat-${fy}.jpg`);
        fs.writeFileSync(failFile, buf);
        report.flatFrames.push({ viewport: vp.key, fineScrollY: fy, file: failFile, lum: +lum.toFixed(1), sd: +sd.toFixed(1), gap, flatRatio });
        if (report.flatFrames.length >= 10) break;
      }
    }
    report.viewports[vp.key] = { frames: frames.length, fineChecked, pageHeight: h };
  } else {
    report.viewports[vp.key] = { frames: frames.length, pageHeight: await page.evaluate(() => document.documentElement.scrollHeight) };
  }

  const cols = vp.mobile ? 10 : 6;
  const tw = vp.mobile ? 156 : 320;
  const th = Math.round((tw * vp.h) / vp.w);
  const rows = Math.ceil(frames.length / cols);
  const comps = [];
  for (const f of frames) {
    const thumb = await sharp(f.file).resize(tw, th).jpeg({ quality: 70 }).toBuffer();
    comps.push({ input: thumb, left: (f.i % cols) * tw, top: Math.floor(f.i / cols) * th });
  }
  await sharp({ create: { width: cols * tw, height: rows * th, channels: 3, background: "#222" } })
    .composite(comps)
    .jpeg({ quality: 75 })
    .toFile(path.join(out, `sheet-${vp.key}.jpg`));
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.gaps.length || report.flatFrames.length) {
  console.error(
    `QA-SHOTS FAIL: ${report.gaps.length} dark-gap frame(s), ${report.flatFrames.length} >${Math.round(FLAT_MAX * 100)}% flat-colour frame(s).`,
  );
  process.exit(1);
}
console.log("QA-SHOTS PASS (no dark gaps or excessive flat frames).");
