---
name: kalash-template-pipeline
description: >-
  Scaffold, skin, gate, and ship Kalash wedding templates via TemplateConfig.
  Use when creating or promoting templates.
---

# Template Pipeline

Canonical detail: `.agent/skills/kalash-template-pipeline/SKILL.md`.

```bash
npm run template:new <id> --religion=… --name="…"
npm run template:check <id>
```

Only `royal-temple` is live. Drafts 404 on prod (`src/proxy.ts`). New templates = unique colour world + scoped CSS + EN/HI + opening ≤150KB cues + art width tokens exact. Promote `listed:true` only after visual QA 390+1440.
