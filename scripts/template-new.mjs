#!/usr/bin/env node
/**
 * Scaffold a new Kalash wedding template (`npm run template:new <id> --religion=hindu-north`).
 * Creates `src/templates/<id>/{template.config.ts,index.tsx,messages.ts}` wired to the
 * shared TemplateRenderer, plus `public/templates/<id>/{scenes,layers,ui,audio,events}/` and ASSETS.md.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("-"));
const relArg = args.find((a) => a.startsWith("--religion="))?.split("=")[1] || "hindu-north";
const nameArg = args.find((a) => a.startsWith("--name="))?.split("=")[1];

if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error("Usage: npm run template:new <template-id> [--religion=hindu-north] [--name=\"Display Name\"]");
  process.exit(1);
}

const displayName =
  nameArg ||
  id
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");

const srcDir = path.join(ROOT, "src", "templates", id);
const pubDir = path.join(ROOT, "public", "templates", id);

if (fs.existsSync(srcDir)) {
  console.error(`Template folder already exists: ${srcDir}`);
  process.exit(1);
}

fs.mkdirSync(srcDir, { recursive: true });
for (const sub of ["scenes", "layers", "ui", "audio", "events"]) {
  fs.mkdirSync(path.join(pubDir, sub), { recursive: true });
}

const camelId = id.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());

fs.writeFileSync(
  path.join(srcDir, "template.config.ts"),
  `import { parseTemplateConfig, type TemplateConfig } from "@/templates/engine/schema";
import { royalTempleConfig } from "@/templates/royal-temple/template.config";

export const ${camelId}Config: TemplateConfig = parseTemplateConfig({
  ...royalTempleConfig,
  meta: {
    ...royalTempleConfig.meta,
    id: "${id}",
    name: "${displayName}",
    hindiName: "${displayName}",
    blurb: "Draft template created with template:new.",
    religion: "${relArg}",
    status: "draft",
    listed: false,
    previewCard: "/templates/${id}/scenes/s1-sky-m-1080w.webp",
  },
});
`,
);

fs.writeFileSync(
  path.join(srcDir, "messages.ts"),
  `import { registerMessages } from "@/lib/i18n";
import { ${camelId}Config } from "@/templates/${id}/template.config";

export function register${displayName.replace(/\s+/g, "")}Messages() {
  registerMessages("en", ${camelId}Config.messages.en);
  registerMessages("hi", ${camelId}Config.messages.hi);
}
`,
);

fs.writeFileSync(
  path.join(srcDir, "index.tsx"),
  `"use client";

import "@/templates/royal-temple/royal-temple.css";
import { TemplateRenderer } from "@/templates/engine/TemplateRenderer";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import { ${camelId}Config } from "@/templates/${id}/template.config";
import type { TemplateId } from "@/lib/schema";
import type { TemplateModule } from "@/templates/types";

export const id = "${id}" as TemplateId;
export const meta = TEMPLATE_META_SYNC[id] ?? ${camelId}Config.meta;

export function registerMessages() {
  /* shared messages registered on module evaluation */
}

export function Render(props: TemplateRenderProps) {
  return <TemplateRenderer config={${camelId}Config} {...props} />;
}

const mod: TemplateModule = { id, meta, Render, registerMessages };
export default mod;
`,
);

fs.writeFileSync(
  path.join(pubDir, "ASSETS.md"),
  `# ${displayName} (\`${id}\`) Assets

- Source artwork goes in \`art-src/${id}/{scenes,layers,ui,events}\`
- Run \`npm run assets:build ${id}\` to generate WebP/AVIF & audio budgets cleanly.
- Status starts as \`status: "draft"\` and \`listed: false\` until \`npm run template:check ${id}\` passes.
`,
);

console.log(`Scaffolded draft template "${id}" cleanly:`);
console.log(`  - src/templates/${id}/{template.config.ts,messages.ts,index.tsx}`);
console.log(`  - public/templates/${id}/{scenes,layers,ui,audio,events,ASSETS.md}`);
console.log(\`Next: register "${id}" in src/lib/schema.ts + src/templates/registry.ts, then run npm run assets:build ${id} && npm run template:check ${id}\`);
