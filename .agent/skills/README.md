# Agent Skills

Installed quality and design skills for Kalash UI & Next.js development:

| Skill | Folder | Source Repository | Commit Hash |
| --- | --- | --- | --- |
| Web Design Guidelines | `.agent/skills/web-design-guidelines` | https://github.com/vercel-labs/agent-skills | `5a37a6329fbad3666c3207392a6a7c0110e92efb` |
| React & Next.js Best Practices | `.agent/skills/react-best-practices` | https://github.com/vercel-labs/agent-skills | `5a37a6329fbad3666c3207392a6a7c0110e92efb` |
| Frontend Design | `.agent/skills/frontend-design` | https://github.com/anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` |
| **Kalash Design** (product + invite tokens) | `.agent/skills/kalash-design` | this repo | local |
| **Kalash Template Pipeline** | `.agent/skills/kalash-template-pipeline` | this repo | local |

Cursor mirrors (cloud): `.cursor/skills/kalash-design`, `.cursor/skills/kalash-template-pipeline`.

Master execution prompt: [`docs/ANTIGRAVITY_NEXT_PROMPT.md`](../../docs/ANTIGRAVITY_NEXT_PROMPT.md).

## Required per kernel template
1. `frontend-design` — commit to one bold aesthetic (see BRIEF.md)
2. `kalash-design` — tokens / type floors
3. `web-design-guidelines` — audit pass on `index.tsx` + CSS
4. `gsap-core` / `gsap-scrolltrigger` — only when adding motion beyond CSS
5. `kalash-template-pipeline` — `template:new` → `kit:new` → `template:check` → preview

Volume-line path: `src/templates/defs/<id>.ts` + `KernelRender`. Royal Temple stays bespoke.
