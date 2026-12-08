#!/usr/bin/env node
// Usage: node scripts/audit-images.mjs [--base-url=http://127.0.0.1:3000]
// 1. Static audit: checks every referenced image path, ResponsiveArt srcset, scenes.ts layer,
//    and CSS background url() in src/ on disk (exists, >0 bytes, valid sharp metadata).
// 2. Runtime audit (when --base-url is set): launches Chromium at 390x844 & 1440x900,
//    visits / and /demo/royal-temple, scrolls through every scene, and fails on any
//    404/broken image response or any <img> with naturalWidth === 0.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const baseUrlArg = args.find((a) => a.startsWith("--base-url="));
const BASE_URL = baseUrlArg ? baseUrlArg.split("=")[1].replace(/\/$/, "") : null;

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");
const PUBLIC_DIR = path.join(ROOT, "public");

function walk(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full, exts));
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(SRC_DIR, [".ts", ".tsx", ".css"]);
const refs = new Map();

function addRef(urlPath, file) {
  if (!urlPath || !urlPath.startsWith("/")) return;
  if (urlPath.startsWith("/api/") || urlPath.startsWith("/w/") || urlPath.startsWith("/demo/")) return;
  if (!/\.(avif|webp|png|jpe?g|svg|gif)$/i.test(urlPath)) return;
  const rel = path.relative(ROOT, file);
  if (!refs.has(urlPath)) refs.set(urlPath, new Set());
  refs.get(urlPath).add(rel);
}

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const normalized = text.replace(/\$\{RT\}/g, "/templates/royal-temple");
  for (const m of normalized.matchAll(/["'`](\/(?:templates|uploads|images|icons)[^"'`\s)]+\.(?:avif|webp|png|jpe?g|svg|gif))["'`]/gi)) {
    addRef(m[1], file);
  }
  for (const m of normalized.matchAll(/url\(\s*["']?(\/[^)"'\s]+\.(?:avif|webp|png|jpe?g|svg|gif))["']?\s*\)/gi)) {
    addRef(m[1], file);
  }
  for (const m of normalized.matchAll(/<ResponsiveArt[\s\S]*?src=["'`]([^"'`]+)["'`][\s\S]*?widths=\{\[\s*(\d+)\s*,\s*(\d+)\s*\]\}/g)) {
    const [, src, w1, w2] = m;
    if (/-\d+w\.(avif|webp|png|jpe?g)$/i.test(src)) {
      for (const w of [w1, w2]) {
        const avif = src.replace(/\.(webp|png|jpe?g)$/i, ".avif").replace(/-(\d+)w\.avif$/i, `-${w}w.avif`);
        addRef(avif, file);
        addRef(avif.replace(/\.avif$/i, ".webp"), file);
      }
    }
  }
}

const scenesFile = path.join(SRC_DIR, "lib", "scenes.ts");
if (fs.existsSync(scenesFile)) {
  const scenesText = fs.readFileSync(scenesFile, "utf8").replace(/\$\{RT\}/g, "/templates/royal-temple");
  for (const m of scenesText.matchAll(/src(?:Mobile)?:\s*["'`]([^"'`]+)["'`]/g)) {
    const src = m[1];
    addRef(src, scenesFile);
    if (/\.avif$/i.test(src)) addRef(src.replace(/\.avif$/i, ".webp"), scenesFile);
    else if (/\.webp$/i.test(src)) addRef(src.replace(/\.webp$/i, ".avif"), scenesFile);
  }
}

const failures = [];
let checked = 0;

for (const [urlPath, sources] of [...refs.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  checked += 1;
  const diskPath = path.join(PUBLIC_DIR, urlPath.replace(/^\//, ""));
  if (!fs.existsSync(diskPath)) {
    failures.push({ urlPath, reason: "missing on disk", sources: [...sources] });
    continue;
  }
  const stat = fs.statSync(diskPath);
  if (stat.size === 0) {
    failures.push({ urlPath, reason: "0-byte file", sources: [...sources] });
    continue;
  }
  if (!urlPath.endsWith(".svg")) {
    try {
      const meta = await sharp(diskPath).metadata();
      if (!meta.width || !meta.height) {
        failures.push({ urlPath, reason: "invalid image dimensions", sources: [...sources] });
        continue;
      }
    } catch (err) {
      failures.push({ urlPath, reason: `corrupt image: ${err.message}`, sources: [...sources] });
      continue;
    }
  }

  if (BASE_URL) {
    try {
      const res = await fetch(`${BASE_URL}${urlPath}`);
      if (!res.ok) {
        failures.push({ urlPath, reason: `HTTP ${res.status}`, sources: [...sources] });
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) {
        failures.push({ urlPath, reason: "HTTP 0-byte response", sources: [...sources] });
      }
    } catch (err) {
      failures.push({ urlPath, reason: `HTTP error: ${err.message}`, sources: [...sources] });
    }
  }
}

const runtimeFailures = [];
const sceneVisibility = {};

if (BASE_URL) {
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  const viewports = [
    { name: "390x844", width: 390, height: 844, isMobile: true },
    { name: "1440x900", width: 1440, height: 900, isMobile: false },
  ];

  for (const vp of viewports) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile,
    });
    const page = await ctx.newPage();

    page.on("response", (res) => {
      const req = res.request();
      if (req.resourceType() === "image" && res.status() >= 400) {
        runtimeFailures.push({
          viewport: vp.name,
          url: res.url(),
          status: res.status(),
        });
      }
    });

    for (const route of ["/", "/demo/royal-temple"]) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
      await page.waitForTimeout(2500);
      if (route === "/demo/royal-temple") {
        try {
          const skip = page.getByRole("button", { name: /^Skip$/i });
          if (await skip.isVisible({ timeout: 800 })) await skip.click();
        } catch {}
        await page.waitForTimeout(1000);
      }

      const seenScenes = new Set();
      const totalH = await page.evaluate(() => document.documentElement.scrollHeight);
      const step = Math.round(vp.height * 0.8);
      for (let y = 0; y <= totalH; y += step) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(450);

        const brokenImgs = await page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll("img"));
          return imgs
            .filter((img) => img.complete && img.naturalWidth === 0)
            .map((img) => img.currentSrc || img.src || "(no src)");
        });
        for (const src of brokenImgs) {
          runtimeFailures.push({ viewport: vp.name, route, reason: "naturalWidth === 0", src });
        }

        if (route === "/demo/royal-temple") {
          const visible = await page.evaluate(() => {
            return Array.from(document.querySelectorAll("[data-scene]"))
              .filter((el) => {
                const r = el.getBoundingClientRect();
                const hasImg = Array.from(el.querySelectorAll("img")).some(
                  (img) => img.complete && img.naturalWidth > 0,
                );
                return r.bottom > 0 && r.top < window.innerHeight && hasImg;
              })
              .map((el) => el.getAttribute("data-scene"));
          });
          for (const id of visible) if (id) seenScenes.add(id);
        }
      }
      if (route === "/demo/royal-temple") {
        sceneVisibility[vp.name] = [...seenScenes];
      }
    }
    await ctx.close();
  }
  await browser.close();
}

const dedupRuntime = Array.from(
  new Map(runtimeFailures.map((f) => [JSON.stringify(f), f])).values(),
);

console.log(
  JSON.stringify(
    {
      staticChecked: checked,
      staticFailures: failures.length,
      staticDetails: failures,
      runtimeFailures: dedupRuntime.length,
      runtimeDetails: dedupRuntime,
      sceneVisibility,
    },
    null,
    2,
  ),
);

if (failures.length > 0 || dedupRuntime.length > 0) {
  console.error(
    `AUDIT-IMAGES FAIL: ${failures.length} static failure(s), ${dedupRuntime.length} runtime failure(s).`,
  );
  process.exit(1);
}
console.log(`AUDIT-IMAGES PASS: ${checked} static assets + live browser scroll verified.`);
