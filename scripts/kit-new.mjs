#!/usr/bin/env node
/**
 * Kalash art-kit pipeline (`npm run kit:new <id>`).
 * Creates public/templates/<id>/{scenes,ui,demo}/ with:
 *  - medallion SVG → avif/webp
 *  - hero / pavilion derived from a seed image (peacock-garden by default) with hue/saturation tint
 *  - 4 demo gallery crops
 *  - manifest.json + PROMPTS.md (for regenerating with a real image model later)
 *
 * Usage:
 *   node scripts/kit-new.mjs rajasthani-palace --hue=25 --sat=1.15 --motif=jharokha
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const id = process.argv[2];
if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error("Usage: npm run kit:new <id> [--hue=0] [--sat=1] [--bright=1] [--motif=arch]");
  process.exit(1);
}

const arg = (k, d) => {
  const hit = process.argv.find((a) => a.startsWith(`--${k}=`));
  return hit ? hit.split("=")[1] : d;
};
const hue = Number(arg("hue", "0"));
const sat = Number(arg("sat", "1"));
const bright = Number(arg("bright", "1"));
const motif = arg("motif", "arch");

const outDir = path.join(ROOT, "public", "templates", id);
const seedHero = path.join(ROOT, "public/templates/peacock-garden/scenes/hero-m-576w.webp");
const seedPav = path.join(ROOT, "public/templates/peacock-garden/scenes/pavilion-1024w.webp");

for (const sub of ["scenes", "ui", "demo"]) {
  fs.mkdirSync(path.join(outDir, sub), { recursive: true });
}

const MOTIF_PATHS = {
  arch: "M50 8 C78 8 92 28 92 52 L92 88 L8 88 L8 52 C8 28 22 8 50 8 Z",
  jharokha: "M50 6 C72 6 88 22 88 44 L88 90 L12 90 L12 44 C12 22 28 6 50 6 Z",
  scallop: "M50 10 C65 10 78 18 86 30 C90 20 96 22 96 34 L96 88 L4 88 L4 34 C4 22 10 20 14 30 C22 18 35 10 50 10 Z",
  lotus: "M50 12 C62 20 78 28 86 44 C74 40 66 48 50 70 C34 48 26 40 14 44 C22 28 38 20 50 12 Z",
  geometric:
    "M18 12 L82 12 L94 28 L94 72 L82 88 L18 88 L6 72 L6 28 Z",
};

const fill = motifFill(id);
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="640" height="640">
  <defs>
    <radialGradient id="g" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#fff8e8"/>
      <stop offset="55%" stop-color="${fill.mid}"/>
      <stop offset="100%" stop-color="${fill.deep}"/>
    </radialGradient>
  </defs>
  <circle cx="50" cy="50" r="48" fill="url(#g)" stroke="${fill.gold}" stroke-width="2.5"/>
  <path d="${MOTIF_PATHS[motif] || MOTIF_PATHS.arch}" fill="none" stroke="${fill.gold}" stroke-width="1.6" opacity="0.9" transform="translate(0,2) scale(1)"/>
  <circle cx="50" cy="50" r="14" fill="none" stroke="${fill.gold}" stroke-width="1.2"/>
  <circle cx="50" cy="50" r="4" fill="${fill.gold}"/>
</svg>`;

const medSvg = path.join(outDir, "ui", "medallion.svg");
fs.writeFileSync(medSvg, svg);

async function writePair(input, baseOut, width) {
  const pipeline = sharp(input).resize({ width, withoutEnlargement: true });
  if (typeof input === "string" && input.endsWith(".svg")) {
    // svg: no modulate needed
  } else {
    pipeline.modulate({ hue, saturation: sat, brightness: bright });
  }
  const buf = await pipeline.toBuffer();
  await sharp(buf).webp({ quality: 78 }).toFile(`${baseOut}.webp`);
  await sharp(buf).avif({ quality: 55 }).toFile(`${baseOut}.avif`);
}

async function run() {
  const medBase = path.join(outDir, "ui", "feather-medallion-640w");
  // reuse naming so Kernel Art paths stay consistent with peacock
  await writePair(medSvg, path.join(outDir, "ui", "medallion-640w"), 640);
  // also alias as feather-medallion for drop-in
  fs.copyFileSync(`${outDir}/ui/medallion-640w.webp`, `${medBase}.webp`);
  fs.copyFileSync(`${outDir}/ui/medallion-640w.avif`, `${medBase}.avif`);

  if (fs.existsSync(seedHero)) {
    await writePair(seedHero, path.join(outDir, "scenes", "hero-m-576w"), 576);
  }
  if (fs.existsSync(seedPav)) {
    await writePair(seedPav, path.join(outDir, "scenes", "pavilion-1024w"), 1024);
  }

  // demo gallery: 4 crops from pavilion / hero
  const gallerySrc = fs.existsSync(seedPav) ? seedPav : seedHero;
  if (fs.existsSync(gallerySrc)) {
    const meta = await sharp(gallerySrc).metadata();
    const w = meta.width || 1024;
    const h = meta.height || 1024;
    const crops = [
      { left: 0, top: 0, width: Math.floor(w * 0.55), height: Math.floor(h * 0.55) },
      { left: Math.floor(w * 0.4), top: 0, width: Math.floor(w * 0.55), height: Math.floor(h * 0.55) },
      { left: 0, top: Math.floor(h * 0.35), width: Math.floor(w * 0.55), height: Math.floor(h * 0.55) },
      {
        left: Math.floor(w * 0.35),
        top: Math.floor(h * 0.35),
        width: Math.floor(w * 0.55),
        height: Math.floor(h * 0.55),
      },
    ];
    for (let i = 0; i < 4; i++) {
      const c = crops[i];
      await sharp(gallerySrc)
        .extract({
          left: Math.max(0, c.left),
          top: Math.max(0, c.top),
          width: Math.min(c.width, w - c.left),
          height: Math.min(c.height, h - c.top),
        })
        .modulate({ hue, saturation: sat, brightness: bright })
        .resize(480)
        .webp({ quality: 72 })
        .toFile(path.join(outDir, "demo", `gallery-${i + 1}.webp`));
    }
  }

  const prompts = `# Art kit prompts — ${id}

Regenerate these with an image model for first-class quality. Keep style consistent across the three shots.

## Hero (mobile 576w, also used desktop framed)
Indian wedding invitation illustration, ${motif} frame, vertical 9:16, painted, no text, no watermarks, rich detail, cinematic light.
Palette cue: hue shift ${hue}°, sat ${sat}.

## Pavilion / ornament scene
Wide scenic panel matching the hero world, architecture and garden, no people faces required, soft dusk light.

## Medallion / seal
Circular ornamental seal, gold filigree, ${motif} motif, flat emblem suitable for UI overlay, transparent-friendly centre.

## Premium set (npm run kit:premium ${id})
Locked style per template. Assets land in art/ as .avif + .webp bases:
- gate-doors (720x1280) full-bleed embossed doors
- seal (512x512) gold wax seal
- deity (720x900) blessing figure or culture-appropriate emblem
- garland (1200x520) top florals
- hero (900x1400) and closing (900x1100)
- scene-haldi, scene-mehendi, scene-sangeet, scene-pheras, scene-reception (900x1100)

Seed files were tinted from peacock-garden for a temporary kit; replace with bespoke art before promoting to live.
`;
  fs.writeFileSync(path.join(outDir, "PROMPTS.md"), prompts);

  const manifest = {
    id,
    motif,
    tint: { hue, sat, bright },
    assets: {
      hero: `/templates/${id}/scenes/hero-m-576w`,
      pavilion: `/templates/${id}/scenes/pavilion-1024w`,
      medallion: `/templates/${id}/ui/medallion-640w`,
      galleryDemo: [1, 2, 3, 4].map((n) => `/templates/${id}/demo/gallery-${n}.webp`),
    },
    violations: [],
  };
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`kit:new [${id}] hue=${hue} sat=${sat} motif=${motif}`);
}

function motifFill(templateId) {
  const map = {
    "rajasthani-palace": { mid: "#e8a070", deep: "#8b3a1a", gold: "#c99a3b" },
    "anand-karaj": { mid: "#f0c27a", deep: "#1a2744", gold: "#d4a017" },
    "kerala-temple": { mid: "#c4a574", deep: "#1f4d3a", gold: "#c9a227" },
    "mughal-marble": { mid: "#e8efe9", deep: "#1f6b5a", gold: "#b8974e" },
    "lotus-pond": { mid: "#f3d5df", deep: "#3e6b58", gold: "#c99a3b" },
    "minimal-floral": { mid: "#f5e4e8", deep: "#d48c9a", gold: "#c9a88a" },
    "peacock-garden": { mid: "#cfe0d6", deep: "#0b3b3a", gold: "#b8912e" },
  };
  return map[templateId] || { mid: "#e8dcc8", deep: "#4a3728", gold: "#c99a3b" };
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
