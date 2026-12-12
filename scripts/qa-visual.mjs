#!/usr/bin/env node
/**
 * Kalash Visual & Functional QA Gate (npm run qa:visual)
 * Usage: node scripts/qa-visual.mjs [baseUrl]
 * Exit 1 on any P0 defect (D01-D10, console errors, horizontal overflow, broken images).
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const baseUrl = (
  process.argv[2] || `http://127.0.0.1:${process.env.KALASH_PORT || 3000}`
).replace(/\/$/, "");
const shotDirArg = process.argv.find((a) => a.startsWith("--shotDir="));
const shotOutDir = shotDirArg ? path.resolve(process.cwd(), shotDirArg.split("=")[1]) : null;
if (shotOutDir) fs.mkdirSync(shotOutDir, { recursive: true });
const outDir = path.join(process.cwd(), "qa", "visual");
fs.mkdirSync(outDir, { recursive: true });

function saveRouteShot(route, vp, buf) {
  if (!shotOutDir) return;
  const slug = route === "/" ? "home" : route.replace(/^\/+/, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
  fs.writeFileSync(path.join(shotOutDir, `${slug}__${vp}.png`), buf);
}

const P0_IDS = new Set(["D01", "D02", "D03", "D04", "D05", "D06", "D07", "D08", "D09", "D10", "IMG", "OVR"]);
const defects = [];
const sheetTiles = []; // { label, buf, route, viewport }
const metrics = {
  baseUrl,
  mobileLcpMs: null,
  firstStyledMs: null,
  img4xxCount: 0,
  contrastFailures: 0,
  hindiCoveragePct: 0,
  mobileHeroImageKb: 0,
  ogStatus: {},
};

function addDefect(id, route, viewport, check, detail, rect) {
  const severity = P0_IDS.has(id) ? "P0" : "P1";
  defects.push({ id, severity, route, viewport, check, detail, ...(rect ? { rect } : {}) });
}

function parseRgb(str) {
  const m = (str || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
  if (!m) return null;
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] !== undefined ? Number(m[4]) : 1 };
}

function luminance({ r, g, b }) {
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

async function detectFlatBand(pngBuf) {
  const { data, info } = await sharp(pngBuf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  // Exclude fixed top bar (y < 112px at 1x -> 224 at 2x) and bottom chrome (bottom 76px -> 152 at 2x)
  const scale = Math.max(1, Math.round(h / 844));
  const yStart = 112 * scale;
  const yEnd = h - 80 * scale;
  const minRun = 40 * scale;
  let run = 0;
  let runTop = 0;
  for (let y = yStart; y < yEnd; y++) {
    let sumR = 0, sumG = 0, sumB = 0;
    const step = Math.max(1, Math.floor(w / 120));
    let count = 0;
    for (let x = 0; x < w; x += step) {
      const p = (y * w + x) * 3;
      sumR += data[p];
      sumG += data[p + 1];
      sumB += data[p + 2];
      count++;
    }
    const meanR = sumR / count, meanG = sumG / count, meanB = sumB / count;
    let varSum = 0;
    for (let x = 0; x < w; x += step) {
      const p = (y * w + x) * 3;
      const dr = data[p] - meanR, dg = data[p + 1] - meanG, db = data[p + 2] - meanB;
      varSum += (dr * dr + dg * dg + db * db) / 3;
    }
    const sd = Math.sqrt(varSum / count);
    if (sd < 4) {
      if (run === 0) runTop = y;
      run++;
      if (run >= minRun) {
        return { found: true, top: Math.round(runTop / scale), height: Math.round(run / scale), sd: Number(sd.toFixed(2)) };
      }
    } else {
      run = 0;
    }
  }
  return { found: false };
}

async function phoneFlatRatio(pngBuf, rect) {
  const meta = await sharp(pngBuf).metadata();
  const scaleX = (meta.width || 1) / (rect.vpW || meta.width || 1);
  const left = Math.max(0, Math.round(rect.x * scaleX));
  const top = Math.max(0, Math.round(rect.y * scaleX));
  if (left >= (meta.width || 1) - 20 || top >= (meta.height || 1) - 20) return 0;
  const width = Math.min((meta.width || 1) - left, Math.round(rect.width * scaleX));
  const height = Math.min((meta.height || 1) - top, Math.round(rect.height * scaleX));
  if (width < 20 || height < 20) return 0;
  const crop = await sharp(pngBuf).extract({ left, top, width, height }).resize(120, 220, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const counts = new Map();
  let maxCount = 0;
  const total = crop.info.width * crop.info.height;
  for (let p = 0; p < crop.data.length; p += 3) {
    const key = ((crop.data[p] >> 4) << 8) | ((crop.data[p + 1] >> 4) << 4) | (crop.data[p + 2] >> 4);
    const n = (counts.get(key) || 0) + 1;
    counts.set(key, n);
    if (n > maxCount) maxCount = n;
  }
  return maxCount / Math.max(1, total);
}

async function checkCommon(page, route, viewport) {
  const isNarrow = viewport.startsWith("360") || viewport.startsWith("390");
  const info = await page.evaluate((narrow) => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    const imgs = Array.from(document.querySelectorAll("img"));
    const brokenImgs = imgs
      .filter((img) => {
        const s = getComputedStyle(img);
        if (s.display === "none" || s.visibility === "hidden" || img.loading === "lazy") return false;
        return !img.complete || img.naturalWidth === 0;
      })
      .map((img) => img.currentSrc || img.getAttribute("src") || "(unnamed)");
    const badWa = Array.from(document.querySelectorAll('a[href*="wa.me"]'))
      .map((a) => a.getAttribute("href") || "")
      .filter((href) => !/^https:\/\/wa\.me\/(\d{10,15})?\?text=/.test(href));
    // Single-line pill buttons should not wrap awkwardly
    const wrappedBtns = [];
    for (const el of document.querySelectorAll("a.rt-pill-primary, a.rt-pill-secondary, a.rt-pill-gold, button.rt-pill-primary, button.rt-pill-secondary")) {
      const r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) continue;
      const st = getComputedStyle(el);
      const fs = parseFloat(st.fontSize) || 14;
      if (r.height > fs * 3.8 && (el.textContent || "").trim().length > 0) {
        wrappedBtns.push((el.textContent || "").trim().slice(0, 30));
      }
    }
    const smallTargets = [];
    if (narrow) {
      for (const el of document.querySelectorAll("button, a[href]")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const st = getComputedStyle(el);
        if (st.visibility === "hidden" || st.display === "none") continue;
        // Skip prose inline anchor links inside paragraphs/footers
        if (el.tagName === "A" && el.closest("p, li, nav + div")) continue;
        if (r.height < 30 && !el.closest('[data-section="gallery"]')) {
          smallTargets.push(`${el.tagName}:${(el.textContent || "").trim().slice(0, 18)}(${Math.round(r.width)}x${Math.round(r.height)})`);
        }
      }
    }
    return {
      overflow,
      brokenImgs,
      badWa,
      wrappedBtns,
      smallTargets: smallTargets.slice(0, 5),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  }, isNarrow);

  if (info.overflow) {
    addDefect("OVR", route, viewport, "no-horizontal-overflow", `scrollWidth ${info.scrollWidth} > ${info.innerWidth}`);
  }
  if (info.brokenImgs.length > 0) {
    addDefect("D02", route, viewport, "images-loaded", `Broken images: ${info.brokenImgs.slice(0, 4).join(", ")}`);
  }
  if (info.badWa.length > 0) {
    addDefect("D07", route, viewport, "valid-whatsapp-href", `Invalid wa.me href: ${info.badWa.join(", ")}`);
  }
  if (info.wrappedBtns.length > 0) {
    addDefect("D14", route, viewport, "wrapped-button-text", `Wrapped buttons: ${info.wrappedBtns.join(", ")}`);
  }
  if (info.smallTargets.length > 0) {
    addDefect("P1_HITBOX", route, viewport, "min-touch-target", `Small targets: ${info.smallTargets.join(", ")}`);
  }
}

async function checkContrast(page, route, viewport) {
  const samples = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll("h1, h2, h3, p, a, button, label, span, li"));
    const out = [];
    const bgColor = (node) => {
      let cur = node;
      while (cur && cur.nodeType === 1) {
        const bg = getComputedStyle(cur).backgroundColor;
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
        if (m && (m[4] === undefined || parseFloat(m[4]) > 0.75)) {
          return bg;
        }
        cur = cur.parentElement;
      }
      return "rgb(251, 248, 243)";
    };
    for (const el of els) {
      if (out.length >= 80) break;
      const rect = el.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) continue;
      const st = getComputedStyle(el);
      if (st.visibility === "hidden" || st.display === "none" || parseFloat(st.opacity) < 0.5) continue;
      // Only check leaf-like text elements without gradient clip
      if (st.webkitTextFillColor === "transparent" || st.backgroundClip === "text") continue;
      const txt = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent || "")
        .join("")
        .trim();
      if (txt.length < 3) continue;
      out.push({
        text: txt.slice(0, 40),
        color: st.color,
        bg: bgColor(el),
        fontSize: parseFloat(st.fontSize) || 14,
        fontWeight: parseInt(st.fontWeight, 10) || 400,
      });
    }
    return out;
  });

  const failures = [];
  for (const s of samples) {
    const fg = parseRgb(s.color);
    const bg = parseRgb(s.bg);
    if (!fg || !bg) continue;
    const ratio = contrastRatio(fg, bg);
    const large = s.fontSize >= 24 || (s.fontSize >= 18.66 && s.fontWeight >= 700);
    const min = large ? 3.0 : 4.5;
    if (ratio < min) {
      failures.push(`${s.text} (${ratio.toFixed(2)} < ${min})`);
    }
  }
  if (failures.length > 0) {
    metrics.contrastFailures += failures.length;
    addDefect("D05", route, viewport, "wcag-contrast", failures.slice(0, 3).join("; "));
  }
}

async function checkMotifsOnDisk() {
  const root = path.join(process.cwd(), "public");
  const walk = (dir) => {
    const list = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) list.push(...walk(full));
      else if (entry.name.startsWith("motif-") && /\.(png|webp|avif)$/i.test(entry.name)) list.push(full);
    }
    return list;
  };
  for (const file of walk(root)) {
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const w = info.width, h = info.height;
    const corners = [data[3], data[(w - 1) * 4 + 3], data[((h - 1) * w) * 4 + 3], data[(w * h - 1) * 4 + 3]];
    if (corners.some((a) => a !== 0)) {
      addDefect("D09", "/demo/royal-temple", "asset", "motif-transparent-corners", `${path.relative(process.cwd(), file)} corner alphas=${corners.join(",")}`);
    }
  }
}

async function run() {
  await checkMotifsOnDisk();

  const bundledExe = chromium.executablePath();
  const browser = await chromium.launch(
    bundledExe && fs.existsSync(bundledExe)
      ? { headless: true }
      : { headless: true, channel: "chrome" },
  );

  try {
    // ================= 1. MOBILE (390x844 DPR 2, 4x CPU, Fast 3G) =================
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await mobileCtx.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => false });
    });

    const mPage = await mobileCtx.newPage();
    const cdp = await mobileCtx.newCDPSession(mPage);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 562,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });

    const attachMonitors = (page, routeName, vpName) => {
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          addDefect("IMG", routeName, vpName, "console-error", msg.text().slice(0, 140));
        }
      });
      page.on("pageerror", (err) => {
        addDefect("IMG", routeName, vpName, "page-error", err.message.slice(0, 140));
      });
      page.on("response", (res) => {
        const st = res.status();
        const type = res.request().resourceType();
        if (st >= 400 && (type === "image" || res.url().includes("/templates/") || res.url().includes("/marketing/"))) {
          metrics.img4xxCount++;
          addDefect("D02", routeName, vpName, "image-4xx", `${st} ${res.url()}`);
        }
      });
    };

    // --- Mobile /demo/royal-temple full journey ---
    const preTapAudio = [];
    let tapped = false;
    mPage.on("request", (req) => {
      if (!tapped && req.url().includes("/audio/")) {
        preTapAudio.push(req.url());
      }
    });
    attachMonitors(mPage, "/demo/royal-temple", "390x844");
    await mPage.addInitScript(() => {
      window.__kalashLcp = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__kalashLcp = entry.startTime;
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });

    const navStart = Date.now();
    await mPage.goto(`${baseUrl}/demo/royal-temple`, { waitUntil: "domcontentloaded", timeout: 60000 });

    // D08 & D01: Envelope visible at t=0 + hero SSR names present
    const t0Check = await mPage.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      const hero = document.querySelector('[data-cinematic-scene="approach"]');
      const hasNames = Boolean(hero && hero.textContent && hero.textContent.includes("Vihaan"));
      const preloads = document.querySelectorAll('link[rel="preload"][as="image"]').length;
      return { loaderVisible: Boolean(dialog), hasNames, preloads };
    });
    if (!t0Check.loaderVisible) addDefect("D08", "/demo/royal-temple", "390x844", "loader-at-t0", "Envelope dialog not visible at t=0");
    if (!t0Check.hasNames) addDefect("D01", "/demo/royal-temple", "390x844", "ssr-hero-names", "Hero couple names missing in initial SSR DOM");
    if (t0Check.preloads < 2) addDefect("D01", "/demo/royal-temple", "390x844", "hero-preloads", `Expected preload links, found ${t0Check.preloads}`);

    // Capture timed frames at 1.5s, 3s, 6s
    const shotAt = async (targetMs, label) => {
      const rem = targetMs - (Date.now() - navStart);
      if (rem > 0) await mPage.waitForTimeout(rem);
      sheetTiles.push({ label, route: "/demo/royal-temple", viewport: "390x844", buf: await mPage.screenshot() });
    };
    await shotAt(1500, "demo m t=1.5s");
    await shotAt(3000, "demo m t=3s");
    await shotAt(6000, "demo m t=6s");

    await mPage.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});

    // Verify no loop audio requested before tap (only envelope-open.mp3 allowed)
    const nonEnvelopeAudio = preTapAudio.filter((u) => !u.includes("envelope-open.mp3"));
    if (nonEnvelopeAudio.length > 0) {
      addDefect("D08", "/demo/royal-temple", "390x844", "no-pre-tap-loop-audio", `Fetched pre-tap audio: ${nonEnvelopeAudio.join(", ")}`);
    }

    // Measure first styled & LCP & mobile hero weight
    const heroStats = await mPage.evaluate(() => {
      const lcp = Math.round(window.__kalashLcp || 0);
      const navEntry = performance.getEntriesByType("navigation")[0];
      const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime || 0;
      const imgs = Array.from(document.querySelectorAll('[data-cinematic-scene="approach"] img'));
      const loadedHeroImgs = imgs.filter((img) => img.complete && img.naturalWidth > 0).length;
      const resBytes = performance
        .getEntriesByType("resource")
        .filter((r) => r.initiatorType === "img" || /\.(avif|webp|png|jpg)(\?|$)/i.test(r.name))
        .reduce((acc, r) => acc + (r.transferSize || r.encodedBodySize || 0), 0);
      return { lcp, fcp: Math.round(fcp || (navEntry ? navEntry.domContentLoadedEventEnd : 0)), loadedHeroImgs, resBytes };
    });
    metrics.mobileLcpMs = heroStats.lcp || null;
    metrics.firstStyledMs = heroStats.fcp || null;
    metrics.mobileHeroImageKb = Math.round(heroStats.resBytes / 1024);

    if (heroStats.loadedHeroImgs < 5) {
      addDefect("D20", "/demo/royal-temple", "390x844", "mobile-hero-layers", `Expected >=5 loaded hero layers, got ${heroStats.loadedHeroImgs}`);
    }
    if (heroStats.resBytes > 700 * 1024) {
      addDefect("D20", "/demo/royal-temple", "390x844", "mobile-hero-weight", `Hero image weight ${(heroStats.resBytes / 1024).toFixed(1)} KB > 700 KB`);
    }

    // D08: Real user envelope tap -> plays opening sequence & music starts playing
    const cta = mPage.getByTestId("envelope-open-btn");
    await cta.waitFor({ state: "visible", timeout: 15000 });
    tapped = true;
    await cta.click();
    await mPage.waitForTimeout(3200);

    const musicState = await mPage.evaluate(() => {
      const audio = document.querySelector("audio");
      const btn = document.querySelector('button[aria-label*="music"], button[aria-label*="संगीत"]');
      return {
        hasAudio: Boolean(audio),
        paused: audio ? audio.paused : true,
        label: btn ? btn.getAttribute("aria-label") : "",
      };
    });
    if (!musicState.hasAudio || musicState.paused) {
      addDefect("D08", "/demo/royal-temple", "390x844", "demo-audio-playing", `Audio paused=${musicState.paused}, hasAudio=${musicState.hasAudio}`);
    }
    if (musicState.label !== "Pause music") {
      addDefect("D08", "/demo/royal-temple", "390x844", "music-button-label", `Expected "Pause music", got "${musicState.label}"`);
    }

    // D03: Verify Cormorant font active on hero names
    const fontOk = await mPage.evaluate(() => {
      const hero = document.querySelector('[data-cinematic-scene="approach"]');
      const ps = hero ? Array.from(hero.querySelectorAll("p")) : [];
      const nameP = ps.find((p) => (p.textContent || "").trim() === "Vihaan");
      const ff = nameP ? getComputedStyle(nameP).fontFamily : "";
      return ff.toLowerCase().includes("cormorant");
    });
    if (!fontOk) addDefect("D03", "/demo/royal-temple", "390x844", "cormorant-font", "Hero names missing Cormorant fontFamily");

    // Scroll journey in 300px Lenis-friendly wheel steps, 400ms each
    const docHeight = await mPage.evaluate(() => document.documentElement.scrollHeight);
    const maxSteps = Math.min(48, Math.ceil(docHeight / 300) + 4);
    let sawDoubleNamesAtY500 = false;
    let sawFlatBand = false;

    for (let step = 0; step < maxSteps; step++) {
      const state = await mPage.evaluate(() => {
        const y = window.scrollY;
        const header = document.querySelector("header");
        const headerRect = header ? header.getBoundingClientRect() : null;
        const app = document.querySelector('[data-cinematic-scene="approach"]');
        let doubleNames = false;
        let labelIntersectsHeader = false;
        if (app && y >= 350 && y <= 750) {
          const ps = Array.from(app.querySelectorAll("p"));
          const openingP = ps.find((p) => (p.textContent || "").trim() === "Vihaan");
          const openingDiv = openingP?.parentElement;
          const subtitleP = ps.find((p) => (p.textContent || "").includes("Two families"));
          const op1 = openingDiv ? parseFloat(getComputedStyle(openingDiv).opacity) : 0;
          const op2 = subtitleP ? parseFloat(getComputedStyle(subtitleP).opacity) : 0;
          if (op1 > 0.12 && op2 > 0.12) doubleNames = true;
          if (subtitleP && headerRect && op2 > 0.1) {
            const sr = subtitleP.getBoundingClientRect();
            if (sr.top < headerRect.bottom) labelIntersectsHeader = true;
          }
        }
        return { y, doubleNames, labelIntersectsHeader, atBottom: y + window.innerHeight >= document.documentElement.scrollHeight - 4 };
      });

      if (state.doubleNames && !sawDoubleNamesAtY500) {
        sawDoubleNamesAtY500 = true;
        addDefect("D13", "/demo/royal-temple", "390x844", "hero-crossfade-double-names", `Overlap around y=${Math.round(state.y)}`);
      }
      if (state.labelIntersectsHeader) {
        addDefect("D13", "/demo/royal-temple", "390x844", "approach-label-header", "Subtitle intersects fixed header");
      }

      const shot = await mPage.screenshot();
      const band = await detectFlatBand(shot);
      if (band.found && !sawFlatBand) {
        sawFlatBand = true;
        addDefect("D12", "/demo/royal-temple", "390x844", "flat-band-detector", `Flat band ${band.height}px at y=${band.top} (sd=${band.sd}) on scroll y=${Math.round(state.y)}`);
      }
      if (step === 0) {
        saveRouteShot("/demo/royal-temple", "390x844", shot);
      }
      if (step % 2 === 0) {
        sheetTiles.push({ label: `demo m y=${Math.round(state.y)}`, route: "/demo/royal-temple", viewport: "390x844", buf: shot });
      }
      if (state.atBottom) break;
      await mPage.mouse.wheel(0, 300);
      await mPage.waitForTimeout(400);
    }

    // Check D10 gallery heading vs header on mobile & common checks
    const mobileGalleryCheck = await mPage.evaluate(() => {
      const gal = document.querySelector('[data-section="gallery"]');
      if (gal) gal.scrollIntoView({ behavior: "instant", block: "start" });
      const imgs = gal ? Array.from(gal.querySelectorAll("img")).map((i) => i.currentSrc || i.getAttribute("src")) : [];
      const h2 = gal?.querySelector("h2");
      const header = document.querySelector("header");
      let intersects = false;
      if (h2 && header) {
        const a = h2.getBoundingClientRect();
        const b = header.getBoundingClientRect();
        intersects = a.top < b.bottom && a.bottom > b.top;
      }
      return { uniqueCount: new Set(imgs).size, total: imgs.length, intersects };
    });
    if (mobileGalleryCheck.total < 4 || mobileGalleryCheck.uniqueCount < 4) {
      addDefect("D10", "/demo/royal-temple", "390x844", "gallery-unique-srcs", `Expected 4 unique imgs, got ${mobileGalleryCheck.uniqueCount}/${mobileGalleryCheck.total}`);
    }
    if (mobileGalleryCheck.intersects) {
      addDefect("D10", "/demo/royal-temple", "390x844", "gallery-header-clearance", "Gallery heading intersects fixed header");
    }

    // D06: Submit demo RSVP and ensure 0 requests to /api/rsvp and real success UI
    let rsvpApiRequests = 0;
    const onReq = (req) => {
      if (req.url().includes("/api/rsvp")) rsvpApiRequests++;
    };
    mPage.on("request", onReq);
    await mPage.evaluate(() => document.querySelector("#rsvp")?.scrollIntoView({ behavior: "instant" }));
    await mPage.waitForTimeout(300);
    await mPage.fill('#rsvp input[required]', "Test Family");
    await mPage.click('#rsvp button[type="submit"]');
    await mPage.waitForTimeout(1000);
    mPage.off("request", onReq);

    const rsvpResult = await mPage.evaluate(() => {
      const text = document.querySelector("#rsvp")?.textContent || "";
      return { hasThanks: /thank you|धन्यवाद/i.test(text), hasNotFound: /wedding not found/i.test(text) };
    });
    if (rsvpApiRequests > 0 || !rsvpResult.hasThanks || rsvpResult.hasNotFound) {
      addDefect("D06", "/demo/royal-temple", "390x844", "demo-rsvp-submit", `apiReqs=${rsvpApiRequests}, hasThanks=${rsvpResult.hasThanks}, notFound=${rsvpResult.hasNotFound}`);
    }

    // D18: Switch to Hindi using top-bar हि pill and measure Devanagari line % + <html lang="hi">
    const hiBtn = mPage.locator("header button", { hasText: "हि" });
    await hiBtn.click();
    await mPage.waitForTimeout(350);
    const htmlLang = await mPage.evaluate(() => document.documentElement.lang);
    if (htmlLang !== "hi") {
      addDefect("D18", "/demo/royal-temple", "390x844", "html-lang-sync", `Expected <html lang="hi">, got "${htmlLang}"`);
    }
    const hindiStats = await mPage.evaluate(() => {
      const lines = (document.body.innerText || "")
        .split(/\n+/)
        .map((l) => l.trim())
        .filter((l) => l.length >= 2)
        // Exclude pure numbers/dates/urls/names/icons/lang toggle tokens
        .filter((l) => {
          if (/^(EN|हि|← All templates|QR|₹[\d,]+|[\d:.,/+\-–—\s❖★↑−+|]+)$/.test(l)) return false;
          if (/^(Vihaan|Ananya|Vihaan & Ananya|V ❖ A|Sharma|Mehta|#VihaanAnanya)$/i.test(l)) return false;
          if (/^[A-Za-z0-9._/-]+@[A-Za-z0-9.-]+$/.test(l)) return false;
          if (/^\d{1,2}(\s+to|\s*–|\s+)[A-Za-z]+\s+\d{4}/.test(l)) return false;
          // Exclude English-only proper names/venue names in demo data
          if (/Amer Heritage|Jaipur|Surya Prakash|Meenakshi|Rajeshwar|Kavita|Raghav|Priya|Vihaan|Ananya|Shagun/i.test(l) && !/[\u0900-\u097F]/.test(l)) return false;
          if (/Sangeet|Haldi|Mehendi|Pheras|Reception/i.test(l) && !/[\u0900-\u097F]/.test(l)) return false;
          if (/(PM|AM|IST)/i.test(l) && /\d/.test(l)) return false;
          return /[A-Za-z\u0900-\u097F]/.test(l);
        });
      const devLines = lines.filter((l) => /[\u0900-\u097F]/.test(l));
      return { total: lines.length, dev: devLines.length, nonDevSample: lines.filter((l) => !/[\u0900-\u097F]/.test(l)).slice(0, 6) };
    });
    const pct = hindiStats.total ? Math.round((hindiStats.dev / hindiStats.total) * 100) : 0;
    metrics.hindiCoveragePct = pct;
    if (pct < 90) {
      addDefect("D18", "/demo/royal-temple", "390x844", "hindi-coverage", `${pct}% (${hindiStats.dev}/${hindiStats.total}); non-Hindi: ${hindiStats.nonDevSample.join(" | ")}`);
    }

    await checkCommon(mPage, "/demo/royal-temple", "390x844");
    await mobileCtx.close();

    // ================= 2. DESKTOP (1440x900) =================
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await deskCtx.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => false });
    });
    const dPage = await deskCtx.newPage();
    attachMonitors(dPage, "/demo/royal-temple", "1440x900");
    await dPage.goto(`${baseUrl}/demo/royal-temple`, { waitUntil: "networkidle", timeout: 45000 });
    const dCta = dPage.getByTestId("envelope-open-btn");
    await dCta.waitFor({ state: "visible", timeout: 15000 });
    await dCta.click();
    await dPage.waitForTimeout(3200);
    const dHeroShot = await dPage.screenshot();
    saveRouteShot("/demo/royal-temple", "1440x900", dHeroShot);
    sheetTiles.push({ label: "demo d hero", route: "/demo/royal-temple", viewport: "1440x900", buf: dHeroShot });

    // Scroll to Invitation & Countdown & Gallery on desktop
    await dPage.evaluate(() => document.querySelector('[data-section="countdown"]')?.scrollIntoView({ behavior: "instant", block: "center" }));
    await dPage.waitForTimeout(450);
    sheetTiles.push({ label: "demo d countdown", route: "/demo/royal-temple", viewport: "1440x900", buf: await dPage.screenshot() });

    const cdCheck = await dPage.evaluate(() => {
      const sec = document.querySelector('[data-section="countdown"]');
      if (!sec) return { overlap: false, lines: 0 };
      const digits = Array.from(sec.querySelectorAll(".tabular-nums")).map((el) => el.getBoundingClientRect());
      let overlap = false;
      for (let i = 0; i < digits.length - 1; i++) {
        if (digits[i].right > digits[i + 1].left + 1) overlap = true;
      }
      const h2 = sec.querySelector("h2");
      let lines = 1;
      if (h2) {
        const st = getComputedStyle(h2);
        const lh = parseFloat(st.lineHeight) || parseFloat(st.fontSize) * 1.1;
        lines = h2.getBoundingClientRect().height / lh;
      }
      return { overlap, lines: Number(lines.toFixed(2)) };
    });
    if (cdCheck.overlap || cdCheck.lines > 2.35) {
      addDefect("D11", "/demo/royal-temple", "1440x900", "desktop-countdown", `overlap=${cdCheck.overlap}, lines=${cdCheck.lines}`);
    }

    // Desktop gallery orphan check
    await dPage.evaluate(() => document.querySelector('[data-section="gallery"]')?.scrollIntoView({ behavior: "instant", block: "center" }));
    await dPage.waitForTimeout(350);
    const deskGallery = await dPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('[data-section="gallery"] button[aria-label]'));
      const ys = new Map();
      for (const b of btns) {
        const y = Math.round(b.getBoundingClientRect().top / 30) * 30;
        ys.set(y, (ys.get(y) || 0) + 1);
      }
      return { counts: Array.from(ys.values()) };
    });
    if (deskGallery.counts.some((c) => c === 1)) {
      addDefect("D10", "/demo/royal-temple", "1440x900", "gallery-no-orphan-row", `Row item counts: ${deskGallery.counts.join(",")}`);
    }
    sheetTiles.push({ label: "demo d gallery", route: "/demo/royal-temple", viewport: "1440x900", buf: await dPage.screenshot() });
    await checkCommon(dPage, "/demo/royal-temple", "1440x900");

    // ================= 3. PUBLIC PRODUCT & LEGAL ROUTES =================
    const publicRoutes = ["/", "/templates", "/about", "/contact", "/login", "/privacy", "/terms", "/refunds"];
    for (const r of publicRoutes) {
      const vps =
        r === "/" || r === "/templates" || r === "/login"
          ? [
              { key: "360x800", w: 360, h: 800, mob: true },
              { key: "390x844", w: 390, h: 844, mob: true },
              { key: "1440x900", w: 1440, h: 900, mob: false },
            ]
          : [
              { key: "390x844", w: 390, h: 844, mob: true },
              { key: "1440x900", w: 1440, h: 900, mob: false },
            ];
      for (const vp of vps) {
        const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mob });
        const p = await ctx.newPage();
        attachMonitors(p, r, vp.key);
        await p.goto(`${baseUrl}${r}`, { waitUntil: "networkidle", timeout: 45000 });
        await p.waitForTimeout(500);
        await checkCommon(p, r, vp.key);
        if (["/privacy", "/terms", "/refunds"].includes(r)) {
          await checkContrast(p, r, vp.key);
        }
        if (r === "/" && vp.key === "1440x900") {
          const forbidden = await p.evaluate(() => {
            const txt = document.body.innerText || "";
            return ["Meera & Kabir", "netbanking", "Secure checkout", "kalash.site"].filter((s) => txt.includes(s));
          });
          if (forbidden.length > 0) {
            addDefect("D19", "/", "1440x900", "honest-landing-copy", `Found forbidden text: ${forbidden.join(", ")}`);
          }
          // Check phone mock flatness (D16+D17)
          const phoneRect = await p.evaluate(() => {
            const img = document.querySelector('img[src*="rt-poster-"]');
            const rect = img?.getBoundingClientRect();
            return rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height, vpW: window.innerWidth } : null;
          });
          const shot = await p.screenshot();
          saveRouteShot(r, vp.key, shot);
          if (phoneRect && phoneRect.width > 40) {
            const flat = await phoneFlatRatio(shot, phoneRect);
            if (flat > 0.8) {
              addDefect("D16+D17", "/", "1440x900", "phone-mockup-poster", `Phone mock is ${(flat * 100).toFixed(1)}% flat (>80%)`);
            }
          }
          sheetTiles.push({ label: `${r} ${vp.key}`, route: r, viewport: vp.key, buf: shot });
        } else if (r === "/templates" && vp.key === "1440x900") {
          const posterImg = p.locator('img[src*="rt-poster-"]').first();
          await posterImg.scrollIntoViewIfNeeded().catch(() => {});
          await p.waitForTimeout(200);
          const phoneRect = await p.evaluate(() => {
            const img = document.querySelector('img[src*="rt-poster-"]');
            const rect = img?.getBoundingClientRect();
            return rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height, vpW: window.innerWidth } : null;
          });
          const shot = await p.screenshot();
          saveRouteShot(r, vp.key, shot);
          if (phoneRect && phoneRect.width > 40) {
            const flat = await phoneFlatRatio(shot, phoneRect);
            if (flat > 0.8) {
              addDefect("D16+D17", "/templates", "1440x900", "templates-phone-poster", `Phone mock is ${(flat * 100).toFixed(1)}% flat (>80%)`);
            }
          }
          sheetTiles.push({ label: `${r} ${vp.key}`, route: r, viewport: vp.key, buf: shot });
        } else {
          const shot = await p.screenshot();
          saveRouteShot(r, vp.key, shot);
          if (vp.key === "390x844") {
            sheetTiles.push({ label: `${r} ${vp.key}`, route: r, viewport: vp.key, buf: shot });
          }
        }
        await ctx.close();
      }
    }

    // ================= 4. D21 OPENGRAPH CHECK =================
    try {
      const demoOgRes = await dPage.request.get(`${baseUrl}/demo/royal-temple/opengraph-image`);
      metrics.ogStatus["/demo/royal-temple/opengraph-image"] = demoOgRes.status();
      if (!demoOgRes.ok()) {
        addDefect("D21", "/demo/royal-temple/opengraph-image", "api", "og-image-response", `Status ${demoOgRes.status()}`);
      } else {
        const buf = await demoOgRes.body();
        const ogMeta = await sharp(buf).metadata();
        const rawOg = await sharp(buf).ensureAlpha().raw().toBuffer();
        let hasTransparent = false;
        for (let i = 3; i < rawOg.length; i += 400) {
          if (rawOg[i] < 250) { hasTransparent = true; break; }
        }
        if (ogMeta.width !== 1200 || ogMeta.height !== 630 || hasTransparent) {
          addDefect("D21", "/demo/royal-temple/opengraph-image", "api", "og-image-opaque-1200x630", `${ogMeta.width}x${ogMeta.height}, transparent=${hasTransparent}`);
        }
      }
    } catch (ogErr) {
      metrics.ogStatus["/demo/royal-temple/opengraph-image"] = "error";
      addDefect("D21", "/demo/royal-temple/opengraph-image", "api", "og-image-response", String(ogErr).slice(0, 120));
    }

    // ================= 5. AUTHENTICATED DASHBOARD ROUTES =================
    await dPage.goto(`${baseUrl}/login`, { waitUntil: "domcontentloaded" });
    const demoOk = await dPage.evaluate(async () => {
      const r = await fetch("/api/auth/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}) });
      return r.ok;
    });

    if (demoOk) {
      const weddingInfo = await dPage.evaluate(async () => {
        const list = await (await fetch("/api/weddings")).json();
        if (list.weddings?.length) return list.weddings[0];
        const created = await (await fetch("/api/weddings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ templateId: "royal-temple" }) })).json();
        return created.wedding;
      });
      const authCookies = await deskCtx.cookies();
      const authRoutes = [
        "/dashboard",
        "/dashboard/new",
        `/dashboard/${weddingInfo.id}`,
        `/dashboard/${weddingInfo.id}/rsvps`,
        `/dashboard/${weddingInfo.id}/wall`,
        "/dashboard/referrals",
      ];

      for (const r of authRoutes) {
        for (const vp of [{ key: "390x844", w: 390, h: 844, mob: true }, { key: "1440x900", w: 1440, h: 900, mob: false }]) {
          const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mob });
          await ctx.addCookies(authCookies);
          const p = await ctx.newPage();
          attachMonitors(p, r, vp.key);
          await p.goto(`${baseUrl}${r}`, { waitUntil: "load", timeout: 45000 });
          await p.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
          await p.waitForTimeout(500);
          await checkCommon(p, r, vp.key);
          await checkContrast(p, r, vp.key);

          // D15 iframe editor preview check on desktop /dashboard/<id>
          if (r === `/dashboard/${weddingInfo.id}` && vp.key === "1440x900") {
            const iframeEl = p.locator('iframe[src*="/demo/"]');
            await iframeEl.waitFor({ state: "visible", timeout: 10000 });
            await p.waitForTimeout(1400);
            const frame = p.frameLocator('iframe[src*="/demo/"]');
            const frameOk = await frame.locator('[data-cinematic-scene="approach"]').evaluate((el) => {
              const pName = Array.from(el.querySelectorAll("p")).find((node) => getComputedStyle(node).fontFamily.toLowerCase().includes("cormorant"));
              const temple = Array.from(el.querySelectorAll("img")).find((img) => img.currentSrc.includes("s1-temple") || img.alt.toLowerCase().includes("temple"));
              return {
                hasCormorant: Boolean(pName),
                templeVisible: Boolean(temple && temple.complete && temple.naturalWidth > 0),
              };
            }).catch(() => ({ hasCormorant: false, templeVisible: false }));
            if (!frameOk.hasCormorant || !frameOk.templeVisible) {
              addDefect("D15", r, vp.key, "editor-preview-iframe", `hasCormorant=${frameOk.hasCormorant}, templeVisible=${frameOk.templeVisible}`);
            }
          }

          const authShot = await p.screenshot();
          saveRouteShot(r, vp.key, authShot);
          if (vp.key === "390x844" || r === `/dashboard/${weddingInfo.id}`) {
            sheetTiles.push({ label: `${r} ${vp.key}`, route: r, viewport: vp.key, buf: authShot });
          }
          await ctx.close();
        }
      }
    } else {
      addDefect("D05", "/api/auth/demo", "api", "demo-login-available", "Demo login returned non-OK (ensure ALLOW_DEMO_LOGIN=true KALASH_FORCE_LOCAL=1)");
    }

    await deskCtx.close();
  } finally {
    await browser.close();
  }

  // ================= 6. CONTACT SHEET & DEFECTS JSON =================
  const tileW = 360;
  const tileH = 440;
  const cols = 6; // 6 * 360 = 2160px <= 2400px
  const rows = Math.max(1, Math.ceil(sheetTiles.length / cols));
  const composites = [];

  for (let i = 0; i < sheetTiles.length; i++) {
    const t = sheetTiles[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const left = col * tileW + 8;
    const top = row * tileH + 28;
    const thumb = await sharp(t.buf).resize(tileW - 16, tileH - 36, { fit: "contain", background: "#FAF7F2" }).toBuffer();
    const matching = defects.filter((d) => d.route === t.route && d.viewport === t.viewport);
    const borderSvg = matching.length
      ? `<rect x="4" y="24" width="${tileW - 8}" height="${tileH - 28}" fill="none" stroke="#DC2626" stroke-width="4"/><rect x="8" y="28" width="120" height="22" fill="#DC2626"/><text x="14" y="43" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">${matching[0].id}</text>`
      : "";
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const labelSvg = Buffer.from(
      `<svg width="${tileW}" height="${tileH}"><rect width="${tileW}" height="${tileH}" fill="#FFFFFF"/><text x="10" y="18" font-family="sans-serif" font-size="12" fill="#1C1917">${esc(t.label)}</text>${borderSvg}</svg>`,
    );
    composites.push({ input: labelSvg, left: col * tileW, top: row * tileH });
    composites.push({ input: thumb, left, top });
  }

  const sheetPath = path.join(outDir, "sheet.jpg");
  for (const q of [82, 70, 58, 46]) {
    const jpg = await sharp({
      create: { width: cols * tileW, height: rows * tileH, channels: 3, background: "#F3EFE8" },
    })
      .composite(composites)
      .jpeg({ quality: q })
      .toBuffer();
    if (jpg.length <= 1500 * 1024 || q === 46) {
      fs.writeFileSync(sheetPath, jpg);
      console.log(`wrote ${path.relative(process.cwd(), sheetPath)} (${(jpg.length / 1024).toFixed(1)} KB, ${sheetTiles.length} frames)`);
      break;
    }
  }

  fs.writeFileSync(path.join(outDir, "defects.json"), JSON.stringify(defects, null, 2));
  fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify(metrics, null, 2));

  const p0 = defects.filter((d) => d.severity === "P0");
  const p1 = defects.filter((d) => d.severity === "P1");
  console.log(`QA-VISUAL: ${p0.length} P0 defects, ${p1.length} P1 defects`);
  if (defects.length) console.log(JSON.stringify(defects, null, 2));
  if (p0.length > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
