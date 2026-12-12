#!/usr/bin/env node
/**
 * Kalash Template Check Gate (`npm run template:check <id>`)
 * Supports:
 *  A) Kernel TemplateDef at src/templates/defs/<id>.ts
 *  B) Legacy TemplateConfig at src/templates/<id>/template.config.ts (royal-temple)
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = process.cwd();
const templateId = process.argv[2] || "royal-temple";
const defTs = path.join(ROOT, "src", "templates", "defs", `${templateId}.ts`);
const configTs = path.join(ROOT, "src", "templates", templateId, "template.config.ts");
const schemaTs = path.join(ROOT, "src", "templates", "engine", "schema.ts");
const defSchemaTs = path.join(ROOT, "src", "templates", "kernel", "def.ts");
const messagesTs = path.join(ROOT, "src", "templates", "kernel", "messages.ts");
const factoryTs = path.join(ROOT, "src", "templates", "defs", "_factory.ts");

const tmpDir = path.join(ROOT, ".tmp-template-check");
fs.mkdirSync(tmpDir, { recursive: true });

function compileTs(filePath, outName, rewrites = []) {
  const src = fs.readFileSync(filePath, "utf8");
  const res = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  });
  let code = res.outputText;
  for (const [from, to] of rewrites) {
    code = code.replace(from, to);
  }
  const outPath = path.join(tmpDir, outName);
  fs.writeFileSync(outPath, code);
  return outPath;
}

function checkAsset(relUrl, maxBytes, label, failures) {
  if (!relUrl || !relUrl.startsWith("/")) return 0;
  // bare base paths (no extension) — check .avif or .webp
  const candidates = relUrl.match(/\.(avif|webp|png|jpg|svg|mp3)$/i)
    ? [relUrl]
    : [`${relUrl}.avif`, `${relUrl}.webp`];
  let bytes = 0;
  let found = false;
  for (const rel of candidates) {
    const full = path.join(ROOT, "public", rel.replace(/^\//, ""));
    if (!fs.existsSync(full)) continue;
    found = true;
    bytes = fs.statSync(full).size;
    if (bytes <= 0) failures.push(`Empty (0 B) ${label}: public${rel}`);
    else if (maxBytes && bytes > maxBytes) {
      failures.push(
        `Oversized ${label}: public${rel} is ${(bytes / 1024).toFixed(1)} KB (> ${(maxBytes / 1024).toFixed(0)} KB)`,
      );
    }
    break;
  }
  if (!found) failures.push(`Missing ${label}: public${candidates[0]} (or sibling formats)`);
  return bytes;
}

async function checkKernelDef() {
  const schemaOut = compileTs(defSchemaTs, "def-schema.mjs", [
    [
      /from\s+["']@\/templates\/engine\/schema["']/g,
      `from "${pathToFileURL(compileTs(schemaTs, "schema.mjs")).href}"`,
    ],
  ]);
  const messagesOut = compileTs(messagesTs, "messages.mjs");
  const factoryOut = compileTs(factoryTs, "factory.mjs", [
    [
      /from\s+["']@\/templates\/kernel\/messages["']/g,
      `from "${pathToFileURL(messagesOut).href}"`,
    ],
    [
      /from\s+["']@\/templates\/kernel\/def["']/g,
      `from "${pathToFileURL(schemaOut).href}"`,
    ],
  ]);
  const defOut = compileTs(defTs, "def.mjs", [
    [
      /from\s+["']@\/templates\/defs\/_factory["']/g,
      `from "${pathToFileURL(factoryOut).href}"`,
    ],
  ]);

  const { parseTemplateDef } = await import(pathToFileURL(schemaOut).href);
  const mod = await import(pathToFileURL(defOut).href);
  const rawDef = Object.values(mod).find(
    (v) => v && typeof v === "object" && "meta" in v && "kit" in v && "skin" in v,
  );
  if (!rawDef) throw new Error(`No TemplateDef export in ${defTs}`);
  const def = parseTemplateDef(rawDef);

  const failures = [];
  const enKeys = Object.keys(def.messages.en);
  const hiKeys = new Set(Object.keys(def.messages.hi));
  if (def.meta.supportsHindi) {
    for (const k of enKeys) {
      if (!hiKeys.has(k) || !def.messages.hi[k]?.trim()) {
        failures.push(`Missing or empty Hindi message key: ${k}`);
      }
    }
  }

  checkAsset(def.kit.hero, 180 * 1024, "kit.hero", failures);
  checkAsset(def.kit.pavilion, 180 * 1024, "kit.pavilion", failures);
  checkAsset(def.kit.medallion, 80 * 1024, "kit.medallion", failures);
  for (const g of def.kit.galleryDemo || []) {
    checkAsset(g, 120 * 1024, "kit.galleryDemo", failures);
  }
  if (def.art) {
    checkAsset(def.art.gateDoors, 220 * 1024, "art.gateDoors", failures);
    checkAsset(def.art.seal, 90 * 1024, "art.seal", failures);
    checkAsset(def.art.deity, 180 * 1024, "art.deity", failures);
    checkAsset(def.art.garland, 140 * 1024, "art.garland", failures);
    if (def.art.hero) checkAsset(def.art.hero, 200 * 1024, "art.hero", failures);
    if (def.art.closing) checkAsset(def.art.closing, 200 * 1024, "art.closing", failures);
    for (const [key, src] of Object.entries(def.art.scenes || {})) {
      if (src) checkAsset(src, 180 * 1024, `art.scenes.${key}`, failures);
    }
    if (!def.shloka?.en || !def.shloka?.hi) failures.push("Premium art requires shloka.en and shloka.hi");
  }

  const manifestPath = path.join(ROOT, "public", "templates", templateId, "manifest.json");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (Array.isArray(manifest.violations) && manifest.violations.length > 0) {
      failures.push(...manifest.violations);
    }
  }

  console.log(
    `template:check [${templateId}] kind=kernel status=${def.meta.status} listed=${def.meta.listed} en=${enKeys.length} hi=${hiKeys.size} opening=${def.opening.kind} frame=${def.frame}`,
  );
  if (failures.length) {
    console.error("TEMPLATE CHECK FAILURES:", failures);
    process.exit(1);
  }
}

async function checkLegacyConfig() {
  if (!fs.existsSync(configTs)) {
    console.error(`Missing template config/def for ${templateId}`);
    process.exit(1);
  }
  const schemaOut = compileTs(schemaTs, "schema.mjs");
  const configOut = compileTs(configTs, "config.mjs", [
    [
      /from\s+["']@\/templates\/engine\/schema["']/g,
      `from "${pathToFileURL(schemaOut).href}"`,
    ],
  ]);
  const { parseTemplateConfig } = await import(pathToFileURL(schemaOut).href);
  const mod = await import(pathToFileURL(configOut).href);
  const exportedConfig = Object.values(mod).find(
    (v) => v && typeof v === "object" && "meta" in v && "tokens" in v,
  );
  if (!exportedConfig) throw new Error(`No TemplateConfig export in ${configTs}`);
  const cfg = parseTemplateConfig(exportedConfig);
  const failures = [];
  const enKeys = Object.keys(cfg.messages.en);
  const hiKeys = new Set(Object.keys(cfg.messages.hi));
  if (cfg.meta.supportsHindi) {
    for (const k of enKeys) {
      if (!hiKeys.has(k) || !cfg.messages.hi[k]?.trim()) {
        failures.push(`Missing or empty Hindi message key: ${k}`);
      }
    }
  }
  const check = (url, max, label) => checkAsset(url, max, label, failures);
  check(cfg.opening.assets.paperTexture, 60 * 1024, "opening paper texture");
  check(cfg.audio.music, 300 * 1024, "background music loop");
  for (const sc of cfg.scenes) {
    for (const a of sc.assets) check(a, 120 * 1024, `scene asset (${sc.id})`);
  }
  for (const [evKey, ev] of Object.entries(cfg.eventArt)) {
    check(ev.src, 60 * 1024, `eventArt.${evKey}`);
  }
  console.log(
    `template:check [${templateId}] kind=legacy status=${cfg.meta.status} listed=${cfg.meta.listed} en=${enKeys.length} hi=${hiKeys.size}`,
  );
  if (failures.length) {
    console.error("TEMPLATE CHECK FAILURES:", failures);
    process.exit(1);
  }
}

async function run() {
  try {
    if (fs.existsSync(defTs)) await checkKernelDef();
    else await checkLegacyConfig();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
