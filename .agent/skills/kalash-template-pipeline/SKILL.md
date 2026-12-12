---
name: kalash-template-pipeline
description: >-
  Scaffold, skin, gate, and ship Kalash wedding templates via TemplateDef kernel.
  Use when creating or promoting templates.
---

# Template Pipeline (kernel)

Canonical detail: `.agent/skills/kalash-template-pipeline/SKILL.md`.

Volume-line templates are **data**: one `src/templates/defs/<id>.ts` + art kit under `public/templates/<id>/`. Rendered by `KernelRender`. Royal Temple stays bespoke.

```bash
npm run template:new <id> --religion=… --name="…" --opening=doors --frame=arch
npm run kit:new <id> --hue=25 --sat=1.1 --motif=jharokha
npm run template:check <id>
```

## Required per template
1. `BRIEF.md` — concept, palette, opening, frame
2. Def passes `parseTemplateDef` (EN/HI parity)
3. Art kit within size budgets (`kit:new` + PROMPTS.md for model regen)
4. Screenshot review at 390 and 1440
5. Status: `draft → preview → live`; `listed: true` only after review
6. Design pass: frontend-design + web-design-guidelines + kalash-design

Preview templates are publicly demable. Drafts 404 on prod (`src/proxy.ts`).
