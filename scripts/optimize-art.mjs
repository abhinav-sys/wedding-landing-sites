/**
 * Royal-temple art pipeline: ensure grey placeholders, emit AVIF/WebP,
 * copy SVG/audio stubs, print size table, fail over ART_SPEC budgets.
 *
 * Usage: node scripts/optimize-art.mjs
 *        node scripts/optimize-art.mjs --placeholders  (force regenerate PNGs)
 */
import { mkdir, copyFile, writeFile, access, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "art-src", "royal-temple");
const OUT_ROOT = path.join(ROOT, "public", "templates", "royal-temple");
const WIDTHS = [640, 1080, 1600, 2560];
const AVIF_QUALITY = 50;
const WEBP_QUALITY = 72;
const forcePlaceholders = process.argv.includes("--placeholders");
const buildMobileHero = process.argv.includes("--mobile-hero");

/** @typedef {{ id: string, folder: 'scenes'|'layers'|'ui'|'audio', w: number, h: number, format: 'avif'|'webp'|'svg'|'mp3', transparent: boolean, maxKb: number, label: string }} Slot */

/** @type {Slot[]} */
const SLOTS = [
  { id: "s1-sky", folder: "scenes", w: 2560, h: 1440, format: "avif", transparent: false, maxKb: 180, label: "s1-sky dawn" },
  { id: "s1-sky-m", folder: "scenes", w: 1080, h: 1920, format: "avif", transparent: false, maxKb: 180, label: "s1-sky-m" },
  { id: "s1-mist-back", folder: "layers", w: 2560, h: 900, format: "webp", transparent: true, maxKb: 90, label: "s1-mist-back" },
  { id: "s1-mist-front", folder: "layers", w: 2560, h: 900, format: "webp", transparent: true, maxKb: 90, label: "s1-mist-front" },
  { id: "s1-temple", folder: "layers", w: 1600, h: 1100, format: "webp", transparent: true, maxKb: 220, label: "s1-temple" },
  { id: "s1-flag", folder: "layers", w: 200, h: 160, format: "webp", transparent: true, maxKb: 40, label: "s1-flag" },
  { id: "s1-toran-left", folder: "layers", w: 700, h: 1100, format: "webp", transparent: true, maxKb: 120, label: "s1-toran-left" },
  { id: "s1-toran-right", folder: "layers", w: 700, h: 1100, format: "webp", transparent: true, maxKb: 120, label: "s1-toran-right" },
  { id: "s1-bell", folder: "layers", w: 120, h: 260, format: "webp", transparent: true, maxKb: 30, label: "s1-bell" },
  { id: "s1-corner-floral-left", folder: "layers", w: 600, h: 600, format: "webp", transparent: true, maxKb: 80, label: "s1-corner-floral-L" },
  { id: "s1-corner-floral-right", folder: "layers", w: 600, h: 600, format: "webp", transparent: true, maxKb: 80, label: "s1-corner-floral-R" },
  { id: "s2-approach", folder: "scenes", w: 2560, h: 1440, format: "avif", transparent: false, maxKb: 220, label: "s2-approach" },
  { id: "s2-approach-m", folder: "scenes", w: 1080, h: 1920, format: "avif", transparent: false, maxKb: 220, label: "s2-approach-m" },
  { id: "s2-couple", folder: "layers", w: 700, h: 1000, format: "webp", transparent: true, maxKb: 150, label: "s2-couple" },
  { id: "s3-jharokha-frame", folder: "layers", w: 2560, h: 1440, format: "webp", transparent: true, maxKb: 280, label: "s3-jharokha" },
  { id: "s3-ganesh-lineart", folder: "layers", w: 800, h: 800, format: "svg", transparent: true, maxKb: 40, label: "s3-ganesh" },
  { id: "s4-garden-pavilion", folder: "scenes", w: 2560, h: 1440, format: "avif", transparent: false, maxKb: 220, label: "s4-garden-pavilion" },
  { id: "s4-garden-pavilion-m", folder: "scenes", w: 1080, h: 1920, format: "avif", transparent: false, maxKb: 220, label: "s4-pavilion-m" },
  { id: "s4-peacock-left", folder: "layers", w: 800, h: 1000, format: "webp", transparent: true, maxKb: 120, label: "s4-peacock-L" },
  { id: "s4-peacock-right", folder: "layers", w: 800, h: 1000, format: "webp", transparent: true, maxKb: 120, label: "s4-peacock-R" },
  { id: "s5-mandap", folder: "layers", w: 1800, h: 1400, format: "webp", transparent: true, maxKb: 240, label: "s5-mandap" },
  { id: "s6-lotus-pond", folder: "scenes", w: 2560, h: 1440, format: "avif", transparent: false, maxKb: 220, label: "s6-lotus-pond" },
  { id: "s6-lotus-pond-m", folder: "scenes", w: 1080, h: 1920, format: "avif", transparent: false, maxKb: 220, label: "s6-lotus-pond-m" },
  { id: "s6-elephant", folder: "layers", w: 1400, h: 1200, format: "webp", transparent: true, maxKb: 200, label: "s6-elephant" },
  { id: "s6-lotus-fg", folder: "layers", w: 2560, h: 600, format: "webp", transparent: true, maxKb: 120, label: "s6-lotus-fg" },
  { id: "paper-grain", folder: "ui", w: 512, h: 512, format: "webp", transparent: false, maxKb: 60, label: "ui/paper-grain" },
  { id: "gold-foil", folder: "ui", w: 1024, h: 1024, format: "webp", transparent: false, maxKb: 120, label: "ui/gold-foil" },
  { id: "shehnai-loop", folder: "audio", w: 0, h: 0, format: "mp3", transparent: false, maxKb: 1229, label: "shehnai-loop" },
  { id: "temple-bell", folder: "audio", w: 0, h: 0, format: "mp3", transparent: false, maxKb: 60, label: "temple-bell" },
];

/** Minimal valid silent MPEG frame (very short). */
const SILENT_MP3 = Buffer.from(
  "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAADhAC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAA4SAgZaIAAAAAAD/+1DEAAAGAAGn9AAAIwgJOTAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAADwAABp/QAAANIAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==",
  "base64",
);

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

function escapeXml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function labelSvg(slot) {
  const fill = slot.transparent ? "rgba(120,120,120,0.45)" : "#9a9a9a";
  const fontSize = Math.max(14, Math.min(slot.w, slot.h) * 0.045);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${slot.w}" height="${slot.h}">
  <rect width="100%" height="100%" fill="${fill}"/>
  <text x="50%" y="48%" text-anchor="middle" font-family="monospace" font-size="${fontSize}" fill="#333">${escapeXml(slot.label)}</text>
  <text x="50%" y="56%" text-anchor="middle" font-family="monospace" font-size="${Math.max(12, fontSize * 0.7)}" fill="#555">${slot.w}×${slot.h} PLACEHOLDER</text>
</svg>`,
  );
}

function ganeshPlaceholderSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" fill="none">
  <rect width="800" height="800" fill="none"/>
  <circle cx="400" cy="360" r="120" stroke="#6E1F2A" stroke-width="6"/>
  <path d="M340 420 Q400 520 460 420" stroke="#6E1F2A" stroke-width="6" fill="none"/>
  <path d="M400 480 Q360 560 300 600" stroke="#6E1F2A" stroke-width="6" fill="none"/>
  <text x="400" y="720" text-anchor="middle" font-family="monospace" font-size="28" fill="#6E1F2A">s3-ganesh-lineart PLACEHOLDER</text>
</svg>
`;
}

async function ensureDirs() {
  await mkdir(SRC_DIR, { recursive: true });
  for (const folder of ["scenes", "layers", "ui", "audio"]) {
    await mkdir(path.join(OUT_ROOT, folder), { recursive: true });
  }
}

async function writePlaceholderPng(slot) {
  const out = path.join(SRC_DIR, `${slot.id}.png`);
  if (!forcePlaceholders && (await exists(out))) return;
  const bg = slot.transparent
    ? { r: 160, g: 160, b: 160, alpha: 0.4 }
    : { r: 154, g: 154, b: 154, alpha: 1 };
  await sharp({
    create: {
      width: slot.w,
      height: slot.h,
      channels: 4,
      background: bg,
    },
  })
    .composite([{ input: labelSvg(slot), top: 0, left: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log(`placeholder PNG  ${slot.id}.png (${slot.w}×${slot.h})`);
}

async function writePlaceholderSvg(slot) {
  const src = path.join(SRC_DIR, `${slot.id}.svg`);
  if (forcePlaceholders || !(await exists(src))) {
    await writeFile(src, ganeshPlaceholderSvg(), "utf8");
    console.log(`placeholder SVG  ${slot.id}.svg`);
  }
}

async function writePlaceholderMp3(slot) {
  const src = path.join(SRC_DIR, `${slot.id}.mp3`);
  if (forcePlaceholders || !(await exists(src))) {
    await writeFile(src, SILENT_MP3);
    console.log(`placeholder MP3  ${slot.id}.mp3`);
  }
}

async function ensurePlaceholders() {
  for (const slot of SLOTS) {
    if (slot.format === "svg") await writePlaceholderSvg(slot);
    else if (slot.format === "mp3") await writePlaceholderMp3(slot);
    else await writePlaceholderPng(slot);
  }
}

async function verifyRequiredSourcesExist() {
  for (const slot of SLOTS) {
    const srcPath =
      slot.format === "svg"
        ? path.join(SRC_DIR, `${slot.id}.svg`)
        : slot.format === "mp3"
          ? path.join(SRC_DIR, `${slot.id}.mp3`)
          : path.join(SRC_DIR, `${slot.id}.png`);
    if (!(await exists(srcPath))) {
      throw new Error(
        `Missing input for ${slot.id}: ${path.relative(ROOT, srcPath)}.\n` +
          `If you want the placeholder pipeline, re-run with: node scripts/optimize-art.mjs --placeholders\n` +
          `Otherwise, provide real sources in art-src/royal-temple/.`,
      );
    }
  }
}

async function emitRaster(slot) {
  const srcPath = path.join(SRC_DIR, `${slot.id}.png`);
  if (!(await exists(srcPath))) {
    throw new Error(`Missing source PNG: ${srcPath}`);
  }
  const outDir = path.join(OUT_ROOT, slot.folder);
  const meta = await sharp(srcPath).metadata();
  const sourceWidth = meta.width || slot.w;

  const canonicalName = `${slot.id}.${slot.format}`;
  const canonicalPath = path.join(outDir, canonicalName);
  let pipeline = sharp(srcPath).resize(slot.w, slot.h, { fit: "fill" });
  if (slot.format === "avif") {
    await pipeline.avif({ quality: AVIF_QUALITY }).toFile(canonicalPath);
  } else {
    await pipeline.webp({ quality: WEBP_QUALITY }).toFile(canonicalPath);
  }

  for (const width of WIDTHS) {
    if (width > sourceWidth && width > slot.w) continue;
    const targetW = Math.min(width, slot.w, sourceWidth);
    if (targetW === slot.w && (slot.format === "avif" || slot.format === "webp")) {
      // still emit both formats at this width for srcset consumers
    }
    const base = path.join(outDir, `${slot.id}-${targetW}`);
    const resized = sharp(srcPath).resize({ width: targetW, withoutEnlargement: true });
    await resized.clone().avif({ quality: AVIF_QUALITY }).toFile(`${base}.avif`);
    await resized.clone().webp({ quality: WEBP_QUALITY }).toFile(`${base}.webp`);
  }

  return canonicalPath;
}

async function emitSvg(slot) {
  const src = path.join(SRC_DIR, `${slot.id}.svg`);
  const dest = path.join(OUT_ROOT, slot.folder, `${slot.id}.svg`);
  await copyFile(src, dest);
  return dest;
}

async function emitMp3(slot) {
  const src = path.join(SRC_DIR, `${slot.id}.mp3`);
  const dest = path.join(OUT_ROOT, slot.folder, `${slot.id}.mp3`);
  await copyFile(src, dest);
  return dest;
}

function formatRow(cols, widths) {
  return cols.map((c, i) => String(c).padEnd(widths[i])).join("  ");
}

async function emitMobileHeroCrops() {
  const MAX_BYTES = 29 * 1024;
  const jobs = [
    { src: "layers/s1-fg-left-900w.webp", out: "layers/s1-fg-left-640w" },
    { src: "layers/s1-fg-right-900w.webp", out: "layers/s1-fg-right-640w" },
    { src: "layers/s1-toran-left-380w.webp", out: "layers/s1-toran-left-640w", cropH: 300 },
    { src: "layers/s1-toran-right-380w.webp", out: "layers/s1-toran-right-640w", cropH: 300 },
  ];
  for (const job of jobs) {
    const srcPath = path.join(OUT_ROOT, job.src);
    const meta = await sharp(srcPath).metadata();
    let pipe = sharp(srcPath);
    if (job.cropH && meta.width && meta.height) {
      pipe = pipe.extract({ left: 0, top: 0, width: meta.width, height: Math.min(meta.height, job.cropH) });
    }
    const baseBuf = await pipe.resize(640).toBuffer();
    for (const q of [48, 42, 36, 30, 24]) {
      const avif = await sharp(baseBuf).avif({ quality: q, effort: 6 }).toBuffer();
      if (avif.length <= MAX_BYTES || q === 24) {
        await writeFile(path.join(OUT_ROOT, `${job.out}.avif`), avif);
        break;
      }
    }
    for (const q of [60, 48, 38, 28, 20]) {
      const webp = await sharp(baseBuf).webp({ quality: q, alphaQuality: 55, effort: 6 }).toBuffer();
      if (webp.length <= MAX_BYTES || q === 20) {
        await writeFile(path.join(OUT_ROOT, `${job.out}.webp`), webp);
        break;
      }
    }
  }
}

async function main() {
  if (buildMobileHero) {
    await emitMobileHeroCrops();
    console.log("mobile hero 640w crops updated.");
    return;
  }
  await ensureDirs();
  if (forcePlaceholders) {
    await ensurePlaceholders();
  } else {
    // Important: the app already ships real assets for royal-temple; we only generate placeholders
    // when explicitly requested.
    await verifyRequiredSourcesExist();
  }

  /** @type {{ path: string, bytes: number, maxKb: number, ok: boolean }[]} */
  const rows = [];

  for (const slot of SLOTS) {
    let outPath;
    if (slot.format === "svg") outPath = await emitSvg(slot);
    else if (slot.format === "mp3") outPath = await emitMp3(slot);
    else outPath = await emitRaster(slot);

    const bytes = (await stat(outPath)).size;
    const maxBytes = slot.maxKb * 1024;
    const ok = bytes <= maxBytes;
    rows.push({
      path: path.relative(ROOT, outPath).replace(/\\/g, "/"),
      bytes,
      maxKb: slot.maxKb,
      ok,
    });
  }

  const widths = [52, 12, 12, 6];
  console.log("\nArt budget table");
  console.log(formatRow(["file", "size", "budget", "status"], widths));
  console.log("-".repeat(90));
  for (const row of rows) {
    const kb = `${(row.bytes / 1024).toFixed(1)} KB`;
    const budget = `${row.maxKb} KB`;
    console.log(formatRow([row.path, kb, budget, row.ok ? "OK" : "FAIL"], widths));
  }

  const failures = rows.filter((r) => !r.ok);
  if (failures.length) {
    console.error(`\n${failures.length} file(s) over ART_SPEC budget.`);
    process.exit(1);
  }

  const pngCount = (await readdir(SRC_DIR)).filter((f) => f.endsWith(".png")).length;
  console.log(`\nart:build OK — ${rows.length} canonical assets, ${pngCount} PNG sources.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
