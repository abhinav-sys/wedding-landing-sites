#!/usr/bin/env node
/**
 * Kalash Template Asset Builder (`npm run assets:build <id>`)
 * - Converts source images in `art-src/<id>/{scenes,layers,ui,events}` into
 *   AVIF & WebP at 480, 828, 1080, 1440, 1920 widths (capped to source width).
 * - Processes `public/audio/*.mp3` cues and `shehnai-source.mp3` (with seamless
 *   tail->head crossfade + 0.5s fade-in + -18 LUFS) into `public/templates/<id>/audio/`.
 * - Writes `public/templates/<id>/manifest.json` and enforces byte budgets.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const templateId = process.argv[2] || "royal-temple";
const SRC_ROOT = path.join(ROOT, "art-src", templateId);
const OUT_ROOT = path.join(ROOT, "public", "templates", templateId);
const PUBLIC_AUDIO = path.join(ROOT, "public", "audio");

const ALL_WIDTHS = [480, 828, 1080, 1440, 1920];
const COMPACT_WIDTHS = [420, 640];

const BUDGETS = {
  heroMaxBytes: 120 * 1024,
  sceneMaxBytes: 90 * 1024,
  eventMaxBytes: 60 * 1024,
  openingTotalMaxBytes: 150 * 1024,
  musicMaxBytes: 300 * 1024,
  cueMaxBytes: 40 * 1024,
};

function findFfmpeg() {
  const scratchFfmpeg = path.join(
    process.env.LOCALAPPDATA ? path.dirname(process.env.LOCALAPPDATA) : "",
    "dummy",
  );
  void scratchFfmpeg;
  const candidates = [
    path.join(
      "C:\\Users\\Aspire7\\.gemini\\antigravity\\brain\\1b85590f-c6fe-479d-a6c9-fed715ab71df\\scratch\\tools\\node_modules\\ffmpeg-static\\ffmpeg.exe",
    ),
    "ffmpeg",
  ];
  for (const c of candidates) {
    if (c === "ffmpeg") return c;
    if (fs.existsSync(c)) return c;
  }
  return "ffmpeg";
}

function encodeAudioCue(ffmpeg, srcFile, outFile, { maxKb = 40, kbps = "56k" } = {}) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  execFileSync(
    ffmpeg,
    [
      "-y",
      "-i",
      srcFile,
      "-vn",
      "-af",
      "loudnorm=I=-18:TP=-2:LRA=9",
      "-ar",
      "44100",
      "-ac",
      "1",
      "-b:a",
      kbps,
      outFile,
    ],
    { stdio: "pipe" },
  );
  let bytes = fs.statSync(outFile).size;
  if (bytes > maxKb * 1024) {
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-i",
        srcFile,
        "-vn",
        "-af",
        "loudnorm=I=-18:TP=-2:LRA=9",
        "-ar",
        "44100",
        "-ac",
        "1",
        "-b:a",
        "48k",
        outFile,
      ],
      { stdio: "pipe" },
    );
    bytes = fs.statSync(outFile).size;
  }
  return bytes;
}

function buildSeamlessLoop(ffmpeg, srcFile, outFile) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  // Extract 36s calm segment, crossfade last 2.0s into start (34s seamless loop) + 0.5s fade-in.
  const tmpSeg = `${outFile}.tmp.wav`;
  try {
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-ss",
        "12",
        "-t",
        "36",
        "-i",
        srcFile,
        "-vn",
        "-ar",
        "44100",
        "-ac",
        "1",
        tmpSeg,
      ],
      { stdio: "pipe" },
    );
    // Use acrossfade on self-looped head/tail or clean fade-in + tail overlap -> 34s @ 64k (~272 KB)
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-i",
        tmpSeg,
        "-i",
        tmpSeg,
        "-vn",
        "-filter_complex",
        "[0:a]atrim=34:36,asetpts=PTS-STARTPTS[tail];[1:a]atrim=0:34,asetpts=PTS-STARTPTS[main];[tail][main]acrossfade=d=1.6:c1=tri:c2=tri,afade=t=in:st=0:d=0.5,loudnorm=I=-18:TP=-2:LRA=9[out]",
        "-map",
        "[out]",
        "-ar",
        "44100",
        "-ac",
        "1",
        "-b:a",
        "64k",
        "-f",
        "mp3",
        outFile,
      ],
      { stdio: "pipe" },
    );
    const sz = fs.statSync(outFile).size;
    if (sz < 40 * 1024) {
      throw new Error(`shehnai loop output unexpectedly tiny (${sz} bytes)`);
    }
  } finally {
    if (fs.existsSync(tmpSeg)) fs.unlinkSync(tmpSeg);
  }
  return fs.statSync(outFile).size;
}

async function processImageFile(folder, filePath) {
  const parsed = path.parse(filePath);
  const baseName = parsed.name.replace(/-src$/, "");
  const outDir = path.join(OUT_ROOT, folder);
  fs.mkdirSync(outDir, { recursive: true });

  const meta = await sharp(filePath).metadata();
  const srcW = meta.width || 1080;
  const targetWidths = folder === "events" || folder === "ui" ? COMPACT_WIDTHS : ALL_WIDTHS;
  const widths = targetWidths.filter((w) => w <= srcW || w === targetWidths[0]);

  const emitted = [];
  for (const w of widths) {
    const resized = sharp(filePath).resize({ width: Math.min(w, srcW), withoutEnlargement: true });
    const avifOut = path.join(outDir, `${baseName}-${w}w.avif`);
    const webpOut = path.join(outDir, `${baseName}-${w}w.webp`);
    const qAvif = folder === "events" ? 36 : folder === "ui" ? 40 : 48;
    const qWebp = folder === "events" ? 68 : folder === "ui" ? 68 : 74;
    await resized.clone().avif({ quality: qAvif, effort: 6 }).toFile(avifOut);
    await resized.clone().webp({ quality: qWebp }).toFile(webpOut);
    emitted.push(
      { file: path.relative(OUT_ROOT, avifOut).replace(/\\/g, "/"), width: w, format: "avif", bytes: fs.statSync(avifOut).size },
      { file: path.relative(OUT_ROOT, webpOut).replace(/\\/g, "/"), width: w, format: "webp", bytes: fs.statSync(webpOut).size },
    );
  }

  // Also emit base unsized `.avif` + `.webp` (480/828 cap) for simple direct paths like ui/envelope-paper.avif & events/*.avif
  const baseW = folder === "events" ? 560 : folder === "ui" ? 640 : 720;
  const baseResized = sharp(filePath).resize({ width: Math.min(baseW, srcW), withoutEnlargement: true });
  const baseAvif = path.join(outDir, `${baseName}.avif`);
  const baseWebp = path.join(outDir, `${baseName}.webp`);
  const baseQAvif = folder === "events" ? 36 : folder === "ui" ? 40 : 48;
  await baseResized.clone().avif({ quality: baseQAvif, effort: 6 }).toFile(baseAvif);
  await baseResized.clone().webp({ quality: folder === "ui" ? 68 : 74 }).toFile(baseWebp);
  emitted.push(
    { file: path.relative(OUT_ROOT, baseAvif).replace(/\\/g, "/"), width: Math.min(baseW, srcW), format: "avif", bytes: fs.statSync(baseAvif).size },
    { file: path.relative(OUT_ROOT, baseWebp).replace(/\\/g, "/"), width: Math.min(baseW, srcW), format: "webp", bytes: fs.statSync(baseWebp).size },
  );

  return emitted;
}

async function run() {
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  const manifest = {
    templateId,
    generatedAt: new Date().toISOString(),
    images: [],
    audio: {},
    violations: [],
  };

  // 1. Process art-src images if present
  for (const folder of ["ui", "events", "scenes", "layers"]) {
    const dir = path.join(SRC_ROOT, folder);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!/\.(png|jpe?g|webp|avif)$/i.test(name)) continue;
      const items = await processImageFile(folder, path.join(dir, name));
      manifest.images.push(...items);
    }
  }

  // 2. Copy + encode audio into public/templates/<id>/audio/
  const ffmpeg = findFfmpeg();
  const audioOutDir = path.join(OUT_ROOT, "audio");
  fs.mkdirSync(audioOutDir, { recursive: true });

  const cueFiles = [
    "seal-break.mp3",
    "envelope-flap.mp3",
    "letter-slide.mp3",
    "blessing-shimmer.mp3",
    "temple-bell.mp3",
    "envelope-open.mp3",
    "ambience-birds.mp3",
  ];

  for (const name of cueFiles) {
    const src = path.join(PUBLIC_AUDIO, name);
    if (!fs.existsSync(src)) continue;
    const out = path.join(audioOutDir, name);
    const kbps = name === "envelope-open.mp3" ? "56k" : name === "ambience-birds.mp3" ? "64k" : "64k";
    const maxKb = name === "ambience-birds.mp3" ? 120 : 40;
    const bytes = encodeAudioCue(ffmpeg, src, out, { maxKb, kbps });
    manifest.audio[name] = { bytes, kb: Number((bytes / 1024).toFixed(1)) };
    if (name !== "ambience-birds.mp3" && bytes > BUDGETS.cueMaxBytes) {
      manifest.violations.push(`Audio cue ${name} is ${(bytes / 1024).toFixed(1)} KB (> 40 KB)`);
    }
  }

  // Shehnai music loop: prefer owner-dropped public/audio/shehnai-source.mp3
  const shehnaiSrcCandidates = [
    path.join(PUBLIC_AUDIO, "shehnai-source.mp3"),
    path.join(SRC_ROOT, "audio", "shehnai-source.mp3"),
    path.join(SRC_ROOT, "audio", "shehnai-source.ogg"),
    path.join(audioOutDir, "shehnai-loop.mp3"),
  ];
  const shehnaiSrc = shehnaiSrcCandidates.find((p) => fs.existsSync(p));
  if (shehnaiSrc) {
    const out = path.join(audioOutDir, "shehnai-loop.mp3");
    const tmpOut = `${out}.new.mp3`;
    const bytes = buildSeamlessLoop(ffmpeg, shehnaiSrc, tmpOut);
    fs.renameSync(tmpOut, out);
    manifest.audio["shehnai-loop.mp3"] = {
      source: path.relative(ROOT, shehnaiSrc).replace(/\\/g, "/"),
      bytes,
      kb: Number((bytes / 1024).toFixed(1)),
    };
    if (bytes > BUDGETS.musicMaxBytes) {
      manifest.violations.push(`Music shehnai-loop.mp3 is ${(bytes / 1024).toFixed(1)} KB (> 300 KB)`);
    }
  }

  // 3. Budget checks across public/templates/<id> (auto-recompress oversized AVIF scenes once)
  const checkIfExists = async (rel, limit, label) => {
    const full = path.join(OUT_ROOT, rel);
    if (!fs.existsSync(full)) return 0;
    let b = fs.statSync(full).size;
    if (b > limit && rel.endsWith(".avif")) {
      const tmp = `${full}.recomp.avif`;
      await sharp(full).avif({ quality: 36, effort: 6 }).toFile(tmp);
      if (fs.statSync(tmp).size < b) {
        fs.renameSync(tmp, full);
        b = fs.statSync(full).size;
      } else {
        fs.unlinkSync(tmp);
      }
    }
    if (b > limit) {
      manifest.violations.push(`${label} (${rel}) is ${(b / 1024).toFixed(1)} KB (> ${(limit / 1024).toFixed(0)} KB)`);
    }
    return b;
  };

  if (templateId === "royal-temple") {
    await checkIfExists("scenes/s1-sky-m-640w.avif", BUDGETS.heroMaxBytes, "Hero mobile sky");
    for (const sc of [
      "scenes/s1-sky-1080w.avif",
      "scenes/s2-approach-m-1080w.avif",
      "scenes/s4-garden-pavilion-m-1080w.avif",
      "scenes/s6-lotus-pond-m-1080w.avif",
    ]) {
      await checkIfExists(sc, BUDGETS.sceneMaxBytes, "Scene image");
    }
    for (const evDir of ["events"]) {
      const fullEvDir = path.join(OUT_ROOT, evDir);
      if (fs.existsSync(fullEvDir)) {
        for (const f of fs.readdirSync(fullEvDir)) {
          if (f.endsWith(".avif")) {
            await checkIfExists(`events/${f}`, BUDGETS.eventMaxBytes, "Event art");
          }
        }
      }
    }
    // Opening budget: envelope-paper.avif + envelope-open.mp3 + s3-ganesh-lineart.svg
    let openingBytes = 0;
    for (const rel of ["ui/envelope-paper.avif", "layers/s3-ganesh-lineart.svg", "audio/envelope-open.mp3"]) {
      const full = path.join(OUT_ROOT, rel);
      if (fs.existsSync(full)) openingBytes += fs.statSync(full).size;
    }
    manifest.openingTotalBytes = openingBytes;
    if (openingBytes > BUDGETS.openingTotalMaxBytes) {
      manifest.violations.push(`Opening total is ${(openingBytes / 1024).toFixed(1)} KB (> 150 KB)`);
    }
  }

  fs.writeFileSync(path.join(OUT_ROOT, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`assets:build [${templateId}] images=${manifest.images.length} audio=${Object.keys(manifest.audio).length} openingKb=${manifest.openingTotalBytes ? (manifest.openingTotalBytes / 1024).toFixed(1) : 0}`);
  if (manifest.violations.length) {
    console.error("BUDGET VIOLATIONS:", manifest.violations);
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
