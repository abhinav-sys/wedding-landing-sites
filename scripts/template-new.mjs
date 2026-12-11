#!/usr/bin/env node
/**
 * Scaffold a new Kalash kernel template.
 * Creates:
 *  - src/templates/defs/<id>.ts
 *  - src/templates/<id>/index.tsx + BRIEF.md
 *  - runs kit:new for public art kit
 *
 * Usage: npm run template:new <id> [--religion=hindu-north] [--name="Display Name"] [--opening=doors] [--frame=arch]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("-"));
const relArg = args.find((a) => a.startsWith("--religion="))?.split("=")[1] || "hindu-north";
const nameArg = args.find((a) => a.startsWith("--name="))?.split("=")[1];
const opening = args.find((a) => a.startsWith("--opening="))?.split("=")[1] || "doors";
const frame = args.find((a) => a.startsWith("--frame="))?.split("=")[1] || "arch";

if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error(
    'Usage: npm run template:new <template-id> [--religion=hindu-north] [--name="Display Name"] [--opening=doors] [--frame=arch]',
  );
  process.exit(1);
}

const displayName =
  nameArg ||
  id
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");

const camel =
  id.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase()).replace(/^[a-z]/, (c) => c.toUpperCase()) +
  "Def";
// fix: peacockGardenDef style
const defExport =
  id
    .split("-")
    .map((s, i) => (i === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1)))
    .join("") + "Def";

const srcDir = path.join(ROOT, "src", "templates", id);
const defPath = path.join(ROOT, "src", "templates", "defs", `${id}.ts`);

if (fs.existsSync(defPath) || fs.existsSync(srcDir)) {
  console.error(`Template already exists: ${id}`);
  process.exit(1);
}

fs.mkdirSync(srcDir, { recursive: true });

fs.writeFileSync(
  defPath,
  `import { FONT_CLASSIC, makeDef } from "@/templates/defs/_factory";

export const ${defExport} = makeDef({
  meta: {
    id: "${id}",
    name: "${displayName}",
    hindiName: "${displayName}",
    blurb: "Draft kernel template — replace blurb and art kit before preview.",
    religion: "${relArg}",
    priceTierInr: 999,
    tier: "royal",
    status: "draft",
    listed: false,
    supportsHindi: true,
    previewCard: "/templates/${id}/scenes/hero-m-576w.webp",
    accent: "#4A3728",
    previewGradient: "from-[#FBF8F3] via-[#E8DCC8] to-[#4A3728]",
  },
  skin: {
    colors: {
      bg: "#FBF8F3",
      paper: "#F3ECE1",
      ink: "#1C1917",
      muted: "#6B524E",
      accent: "#4A3728",
      accentSoft: "#7A5E12",
      gold: "#C99A3B",
      goldLight: "#F2C45A",
      onDark: "#FBF8F3",
      onDarkMuted: "#E8DCC8",
    },
    fonts: FONT_CLASSIC,
    eventAccents: {
      haldi: "linear-gradient(160deg, #f2c45a, #d9891f)",
      mehendi: "linear-gradient(160deg, #3f9b6a, #14624f)",
      sangeet: "linear-gradient(160deg, #e08aa0, #b24562)",
      pheras: "linear-gradient(160deg, #7a1f2b, #4a3728)",
      reception: "linear-gradient(160deg, #6a54a0, #3b2a5c)",
    },
  },
  opening: { kind: "${opening}" },
  frame: "${frame}",
  layout: { hero: "split", events: "cards" },
});
`,
);

fs.writeFileSync(
  path.join(srcDir, "index.tsx"),
  `"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { ${defExport} } from "@/templates/defs/${id}";

const mod = createKernelModule(${defExport});
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
`,
);

fs.writeFileSync(
  path.join(srcDir, "BRIEF.md"),
  `# ${displayName} — design brief

- **Concept:** (one sentence)
- **Opening:** ${opening}
- **Frame:** ${frame}
- **Palette:** see defs/${id}.ts skin.colors
- **Fonts:** Playfair / Great Vibes / Lora (FONT_CLASSIC)
- **Motif:** replace tinted seed art via \`npm run kit:new ${id}\` then upgrade with model art using public/templates/${id}/PROMPTS.md
`,
);

// register in defs/index.ts if not present
const indexPath = path.join(ROOT, "src", "templates", "defs", "index.ts");
let indexSrc = fs.readFileSync(indexPath, "utf8");
if (!indexSrc.includes(`"${id}"`)) {
  indexSrc = indexSrc.replace(
    `import { peacockGardenDef }`,
    `import { ${defExport} } from "@/templates/defs/${id}";\nimport { peacockGardenDef }`,
  );
  indexSrc = indexSrc.replace(
    "export const KERNEL_DEFS",
    `// NOTE: also add "${id}" to TEMPLATES + TEMPLATE_META_SYNC + TemplateId union\nexport const KERNEL_DEFS`,
  );
  indexSrc = indexSrc.replace(
    `"peacock-garden": peacockGardenDef,`,
    `"peacock-garden": peacockGardenDef,\n  "${id}": ${defExport},`,
  );
  fs.writeFileSync(indexPath, indexSrc);
}

try {
  execFileSync(process.execPath, ["scripts/kit-new.mjs", id, `--motif=${frame}`], {
    cwd: ROOT,
    stdio: "inherit",
  });
} catch {
  console.warn("kit:new failed — run manually later");
}

console.log(`\nScaffolded kernel template "${id}".`);
console.log(`Next: add "${id}" to src/lib/schema.ts TEMPLATE_IDS, registry TEMPLATES, and themes.ts`);
