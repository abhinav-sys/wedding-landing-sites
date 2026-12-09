#!/usr/bin/env node
/**
 * Kalash Template Check Gate (`npm run template:check <id>`)
 * Validates:
 * 1) Zod `TemplateConfig` schema (`src/templates/<id>/template.config.ts`)
 * 2) 100% EN vs HI message key parity when `supportsHindi === true`
 * 3) Every referenced public/ asset exists, is non-zero, and meets size budgets
 * 4) `public/templates/<id>/manifest.json` has zero budget violations
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = process.cwd();
const templateId = process.argv[2] || "royal-temple";
const configTs = path.join(ROOT, "src", "templates", templateId, "template.config.ts");
const schemaTs = path.join(ROOT, "src", "templates", "engine", "schema.ts");

if (!fs.existsSync(configTs)) {
  console.error(`Missing template config: ${configTs}`);
  process.exit(1);
}

const tmpDir = path.join(ROOT, ".tmp-template-check");
fs.mkdirSync(tmpDir, { recursive: true });

function compileTs(filePath, outName, rewriteSchemaImport = false) {
  const src = fs.readFileSync(filePath, "utf8");
  const res = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  });
  let code = res.outputText;
  if (rewriteSchemaImport) {
    code = code.replace(
      /from\s+["']@\/templates\/engine\/schema["']/g,
      `from "${pathToFileURL(path.join(tmpDir, "schema.mjs")).href}"`,
    );
  }
  const outPath = path.join(tmpDir, outName);
  fs.writeFileSync(outPath, code);
  return outPath;
}

async function run() {
  try {
    const schemaOut = compileTs(schemaTs, "schema.mjs", false);
    const configOut = compileTs(configTs, "config.mjs", true);

    const { parseTemplateConfig } = await import(pathToFileURL(schemaOut).href);
    const mod = await import(pathToFileURL(configOut).href);
    const exportedConfig = Object.values(mod).find(
      (v) => v && typeof v === "object" && "meta" in v && "tokens" in v,
    );
    if (!exportedConfig) {
      throw new Error(`No TemplateConfig export found in ${configTs}`);
    }

    const cfg = parseTemplateConfig(exportedConfig);
    const failures = [];

    // 1. i18n key parity
    const enKeys = Object.keys(cfg.messages.en);
    const hiKeys = new Set(Object.keys(cfg.messages.hi));
    if (cfg.meta.supportsHindi) {
      for (const k of enKeys) {
        if (!hiKeys.has(k) || !cfg.messages.hi[k]?.trim()) {
          failures.push(`Missing or empty Hindi message key: ${k}`);
        }
      }
    }

    // 2. Referenced asset existence & byte budgets
    const checkAsset = (relUrl, maxBytes, label) => {
      if (!relUrl || !relUrl.startsWith("/")) return 0;
      const full = path.join(ROOT, "public", relUrl.replace(/^\//, ""));
      if (!fs.existsSync(full)) {
        failures.push(`Missing ${label}: public${relUrl}`);
        return 0;
      }
      const bytes = fs.statSync(full).size;
      if (bytes <= 0) {
        failures.push(`Empty (0 B) ${label}: public${relUrl}`);
      } else if (maxBytes && bytes > maxBytes) {
        failures.push(
          `Oversized ${label}: public${relUrl} is ${(bytes / 1024).toFixed(1)} KB (> ${(maxBytes / 1024).toFixed(0)} KB)`,
        );
      }
      return bytes;
    };

    checkAsset(cfg.opening.assets.paperTexture, 60 * 1024, "opening paper texture");
    if (cfg.opening.assets.mandalaOverlay) {
      checkAsset(cfg.opening.assets.mandalaOverlay, 60 * 1024, "opening mandala overlay");
    }
    checkAsset(cfg.opening.assets.ganeshSvg, 60 * 1024, "opening ganesh SVG");
    checkAsset(cfg.audio.music, 300 * 1024, "background music loop");
    checkAsset(cfg.audio.ambienceBirds, 120 * 1024, "birds ambience");
    for (const [cueKey, cueUrl] of Object.entries(cfg.audio.cues)) {
      checkAsset(cueUrl, 40 * 1024, `audio cue ${cueKey}`);
    }
    for (const sc of cfg.scenes) {
      for (const a of sc.assets) {
        const limit = sc.id === "approach" ? 120 * 1024 : 90 * 1024;
        checkAsset(a, limit, `scene asset (${sc.id})`);
      }
    }
    for (const [evKey, ev] of Object.entries(cfg.eventArt)) {
      checkAsset(ev.src, 60 * 1024, `eventArt.${evKey}`);
    }

    const openingBytes =
      checkAsset(cfg.opening.assets.paperTexture, 60 * 1024, "opening paper") +
      checkAsset(cfg.opening.assets.ganeshSvg, 60 * 1024, "opening ganesh") +
      checkAsset(cfg.opening.cues.open, 40 * 1024, "opening cue");
    if (openingBytes > 150 * 1024) {
      failures.push(`Total opening assets ${(openingBytes / 1024).toFixed(1)} KB (> 150 KB)`);
    }

    // 3. Manifest check
    const manifestPath = path.join(ROOT, "public", "templates", templateId, "manifest.json");
    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      if (Array.isArray(manifest.violations) && manifest.violations.length > 0) {
        failures.push(...manifest.violations);
      }
    }

    console.log(
      `template:check [${templateId}] status=${cfg.meta.status} listed=${cfg.meta.listed} en=${enKeys.length} hi=${hiKeys.size} openingKb=${(openingBytes / 1024).toFixed(1)}`,
    );
    if (failures.length > 0) {
      console.error("TEMPLATE CHECK FAILURES:", failures);
      process.exit(1);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
