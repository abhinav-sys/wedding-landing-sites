#!/usr/bin/env node
// Usage: node scripts/qa-shots.mjs <url> <outDir> [--skip="Skip"] [--step=0.85]
// Scrolls the page slowly at 390x844 (mobile) and 1440x900 (desktop), screenshots every step into <outDir>/{m,d}-NNN.png,
// flags "dark gap" frames (near-uniform dark frame = the scene seam bug), writes <outDir>/report.json and <outDir>/sheet-{m,d}.jpg.
// Exit code 1 if any gap frame is found. Needs: @playwright/test, sharp (both already devDependencies).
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
fs.mkdirSync(out, { recursive: true });

const VPS = [
  { key: "m", w: 390, h: 844, mobile: true },
  { key: "d", w: 1440, h: 900, mobile: false },
];
const report = { url, viewports: {}, gaps: [] };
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
    // Analyse only the middle band so fixed chrome (header, pill, music button) cannot mask a blank frame.
    const meta = await sharp(buf).metadata();
    const band = await sharp(buf)
      .extract({ left: 0, top: Math.round(meta.height * 0.18), width: meta.width, height: Math.round(meta.height * 0.62) })
      .toBuffer();
    const st = await sharp(band).stats();
    const lum = st.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
    const sd = st.channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
    const scrollY = await page.evaluate(() => Math.round(window.scrollY));
    // Gap = almost no detail (low stdev) AND dark (the page background showing through between scenes).
    const gap = sd < 10 && lum < 70;
    frames.push({ i, file, scrollY, lum: +lum.toFixed(1), sd: +sd.toFixed(1), gap });
    if (gap) report.gaps.push({ viewport: vp.key, frame: i, scrollY, lum: +lum.toFixed(1), sd: +sd.toFixed(1) });
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    if (y >= h - vp.h - 2) break;
    const target = Math.min(y + Math.round(vp.h * STEP), h - vp.h);
    // smooth-ish scroll so ScrollTrigger scrubs and lazy images load
    const from = y;
    for (let s = 1; s <= 8; s++) {
      await page.evaluate((v) => window.scrollTo(0, v), Math.round(from + ((target - from) * s) / 8));
      await page.waitForTimeout(90);
    }
    y = target;
    await page.waitForTimeout(700);
  }
  report.viewports[vp.key] = { frames: frames.length, pageHeight: await page.evaluate(() => document.documentElement.scrollHeight) };

  // contact sheet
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
if (report.gaps.length) {
  console.error(`QA-SHOTS FAIL: ${report.gaps.length} dark-gap frame(s). Open ${out}/sheet-*.jpg and fix the seams.`);
  process.exit(1);
}
console.log("QA-SHOTS PASS (no dark gaps). Review the sheets by eye before declaring done.");
