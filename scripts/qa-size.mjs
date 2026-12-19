#!/usr/bin/env node
/**
 * Bundle budget check using size-limit + @size-limit/file (npm run qa:size).
 * Budgets (gzip):
 *   - invite route (/demo/royal-temple) route JS <= 200 KB
 *   - landing route (/) route JS <= 150 KB
 *   - any single client chunk <= 100 KB, except the three.js library chunk
 *     (loaded only by the 3D designs) which may be <= 110 KB
 *   - zero client chunks containing ZodError (zod must remain server-only)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";

const NEXT_DIR = path.resolve(process.cwd(), ".next");
const CHUNKS_DIR = path.join(NEXT_DIR, "static", "chunks");

function walkJs(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJs(full, out);
    else if (entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}

function getHtmlScripts(relHtml) {
  const htmlPath = path.join(NEXT_DIR, relHtml);
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`Missing built HTML: ${htmlPath}. Run \`npm run build\` first.`);
  }
  const html = fs.readFileSync(htmlPath, "utf8");
  return [
    ...new Set(
      [...html.matchAll(/\/_next\/(static\/chunks\/[^"']+\.js)/g)].map((m) =>
        path.join(NEXT_DIR, decodeURIComponent(m[1])),
      ),
    ),
  ].filter((p) => fs.existsSync(p));
}

function getSharedRuntimeSet() {
  const manifestPath = path.join(NEXT_DIR, "build-manifest.json");
  if (!fs.existsSync(manifestPath)) return new Set();
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const shared = [
    ...(manifest.rootMainFiles || []),
    ...(manifest.polyfillFiles || []),
  ];
  return new Set(shared.map((f) => path.join(NEXT_DIR, f)));
}

function main() {
  if (!fs.existsSync(CHUNKS_DIR)) {
    console.error("Missing .next/static/chunks. Run `npm run build` first.");
    process.exit(1);
  }

  const allChunks = walkJs(CHUNKS_DIR);
  const zodChunks = allChunks.filter((p) => fs.readFileSync(p).includes("ZodError"));
  if (zodChunks.length > 0) {
    console.error(
      "FAIL: zod found in client chunks:",
      zodChunks.map((p) => path.relative(CHUNKS_DIR, p)),
    );
    process.exit(1);
  }

  const shared = getSharedRuntimeSet();
  const landingAll = getHtmlScripts("server/app/index.html");
  const inviteAll = getHtmlScripts("server/app/demo/royal-temple.html");

  const landingRoute = landingAll.filter((p) => !shared.has(p));
  const inviteRoute = inviteAll.filter((p) => !shared.has(p));

  const isThree = (p) => fs.readFileSync(p).includes("THREE.BatchedMesh");
  const threeChunks = allChunks.filter(isThree);

  let largestChunk = { file: "", size: 0 };
  for (const p of allChunks.filter((c) => !isThree(c))) {
    const gz = zlib.gzipSync(fs.readFileSync(p)).length;
    if (gz > largestChunk.size) {
      largestChunk = { file: path.relative(CHUNKS_DIR, p), size: gz };
    }
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "kalash-size-"));
  const stage = (arr, sub) => {
    const dir = path.join(tmpDir, sub);
    fs.mkdirSync(dir, { recursive: true });
    return arr.map((p) => {
      const dst = path.join(dir, path.basename(p));
      fs.copyFileSync(p, dst);
      return dst.replace(/\\/g, "/");
    });
  };

  const config = [
    {
      name: "landing (/) route JS",
      path: stage(landingRoute, "landing"),
      gzip: true,
      limit: "150 kB",
    },
    {
      name: "invite (/demo/royal-temple) route JS",
      path: stage(inviteRoute, "invite"),
      gzip: true,
      limit: "200 kB",
    },
    {
      name: `largest single chunk (${largestChunk.file})`,
      path: stage([path.join(CHUNKS_DIR, largestChunk.file)], "largest"),
      gzip: true,
      limit: "100 kB",
    },
    ...threeChunks.map((p, i) => ({
      name: `three.js chunk (${path.relative(CHUNKS_DIR, p)})`,
      path: stage([p], `three-${i}`),
      gzip: true,
      limit: "110 kB",
    })),
  ];

  const tmpCfg = path.join(tmpDir, "size-limit.json");
  fs.writeFileSync(tmpCfg, JSON.stringify(config, null, 2));

  const landingTotalGz = landingAll.reduce(
    (acc, p) => acc + zlib.gzipSync(fs.readFileSync(p)).length,
    0,
  );
  const inviteTotalGz = inviteAll.reduce(
    (acc, p) => acc + zlib.gzipSync(fs.readFileSync(p)).length,
    0,
  );

  try {
    const node22 = path.resolve(process.cwd(), ".tools", "node22", "node.exe");
    const nodeBin = fs.existsSync(node22) ? node22 : process.execPath;
    const bin = path.resolve(process.cwd(), "node_modules", "size-limit", "bin.js");
    const out = execFileSync(nodeBin, [bin, "--config", tmpCfg, "--json"], {
      encoding: "utf8",
    });
    const results = JSON.parse(out);
    let failed = false;
    for (const r of results) {
      const kb = (r.size / 1024).toFixed(1);
      const lim = (r.sizeLimit / 1024).toFixed(0);
      if (!r.passed) failed = true;
      console.log(`${r.passed ? "PASS" : "FAIL"} ${r.name}: ${kb} KB gzip (limit <= ${lim} KB)`);
    }
    console.log(
      `INFO total HTML <script> gzip (incl. Next.js/React runtime): landing=${(landingTotalGz / 1024).toFixed(1)} KB, invite=${(inviteTotalGz / 1024).toFixed(1)} KB`,
    );
    console.log("PASS zod client chunks: 0");
    if (failed) process.exit(1);
  } catch (err) {
    if (err.stdout) console.log(err.stdout);
    if (err.stderr) console.error(err.stderr);
    process.exit(1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
