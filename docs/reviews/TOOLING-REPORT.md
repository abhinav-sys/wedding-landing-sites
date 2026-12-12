# Kalash — Quality Tooling Audit & Verification Report

**Branch:** `cursor/production-saas-6248`  
**Audit Date:** 2026-12-12  
**Spec:** [`docs/ANTIGRAVITY_TOOLING_PROMPT.md`](../ANTIGRAVITY_TOOLING_PROMPT.md)

## Step 1–8, 6b, 6c Verification Status

| Step | Scope | Status | Proof (File / Script / Evidence) |
| --- | --- | --- | --- |
| **Step 1** | Agent skills (`web-design-guidelines`, `react-best-practices`, `frontend-design`) | DONE | `.agent/skills/README.md`, `.agent/skills/{web-design-guidelines,react-best-practices,frontend-design}/` |
| **Step 2** | Playwright visual regression + axe a11y | DONE | `tests/visual/invite.spec.ts`, `tests/visual/kernel-smoke.spec.ts`, `tests/a11y/axe.spec.ts`, `playwright.config.ts`; scripts `qa:visual-regress`, `qa:a11y`, `qa:update-baselines` |
| **Step 3** | Lighthouse CI + Unlighthouse | DONE | `lighthouserc.json`, `lighthouserc.desktop.json`; scripts `qa:lhci`, `qa:unlighthouse`; `docs/reviews/unlighthouse/summary.md` (29 live URLs scanned) |
| **Step 4** | Bundle budget (`size-limit`) | DONE | `scripts/qa-size.mjs`; script `qa:size` (`size-limit` + `@size-limit/file` in `devDependencies`) |
| **Step 5** | SVG / image optimization (`svgo`, `sharp`) | DONE | `svgo.config.mjs`, `scripts/optimize-art.mjs`, script `optimize:svg`; 0 PNG/JPG assets > 150 KB in `public/` (all scene/hero/art assets are AVIF/WebP) |
| **Step 6** | Free error visibility (Cloudflare Observability) | DONE | `wrangler.jsonc` (`"observability": { "enabled": true }`); zero Sentry or runtime SDK in Worker |
| **Step 6b** | Workers 10 ms CPU guard (live) | DONE | `scripts/qa-live-errors.mjs` (`qa:live-errors`), `docs/reviews/cpu/2026-12-10.jsonl`, `docs/reviews/cpu/summary.md` |
| **Step 6c** | Nightly DB backup + restore guide | DONE (workflow + docs) | `.github/workflows/db-backup.yml` (cron `0 21 * * *`, pg17 client, AES256 `gpg`), `docs/RESTORE.md` |
| **Step 7** | GitHub Actions quality pipeline | DONE | `.github/workflows/quality.yml` (`checks` + `live` jobs on `cursor/production-saas-6248` & `main`) |
| **Step 8** | Free stack documentation | DONE | `docs/FREE_STACK.md` |

## Measurements & Fixes From This Audit

### Bundle Budget (`npm run qa:size`)
- **Defect found:** Moving template defs to `makeDef()` (`parseTemplateDef()` in `src/templates/kernel/def.ts`) + importing `skinToCssVars` from `def.ts` in `KernelRender.tsx` pulled `zod` into client chunk `72-1d018b43b169f4d4.js`.
- **Fix:** Extracted pure CSS-var helper `skinToCssVars` into `src/templates/kernel/skin.ts` (zero `zod` import), constructed typed defaults in `src/templates/defs/_factory.ts` without runtime `parseTemplateDef()`, and moved runtime Zod validation (`parseTemplateDef`) into `scripts/template-check.mjs`.
- **After (`qa:size` output):**
  - `landing (/)` route JS: **63.5 KB gzip** (limit `<= 146 KB`) — PASS
  - `invite (/demo/royal-temple)` route JS: **137.3 KB gzip** (limit `<= 195 KB`) — PASS
  - Largest single chunk (`framework-7db505987826b98f.js`): **67.1 KB gzip** (limit `<= 98 KB`) — PASS
  - Client chunks containing `ZodError`: **0** — PASS

### Accessibility (`npm run qa:a11y`)
- **Defect found:** Axe (`wcag2aa` / `color-contrast`) flagged `.kn-eyebrow` across kernel templates (`peacock-garden`, `rajasthani-palace`, `anand-karaj`) using `var(--kn-gold)` on light parchment/paper backgrounds (`2.03–2.61:1`, below `4.5:1`).
- **Fix:** Updated `src/templates/kernel/kernel.css` to set `--kn-gold-text: #6e520e` (`>= 6.1:1` contrast on all kernel paper/bg surfaces) for light-surface gold labels while keeping `--kn-gold-light` inside `.kn-on-dark`.
- **After (`qa:a11y` output):** **7/7 tests passed** (`/demo/royal-temple`, `peacock-garden`, `rajasthani-palace`, `anand-karaj`, `/`, `/login`, `/dashboard`) with zero `serious` or `critical` violations.

### SVG & Raster Assets (`npm run optimize:svg`)
- `svgo -f public -r --config svgo.config.mjs`: **`41,291` -> `40,433` bytes (`858` bytes saved; ~17–19% reduction on kernel `medallion.svg` icons)** with `cleanupIds: false` preserving all CSS/GSAP IDs.
- Verified `0` PNG/JPG files > 150 KB under `public/`.

### Lighthouse CI (Local Build) & Unlighthouse (Live)
- **Unlighthouse (`npm run qa:unlighthouse` -> [`unlighthouse/summary.md`](./unlighthouse/summary.md)):** Scanned 29 routes on live `kalash.kalash-weddings.workers.dev`. A11y `0.95–1.00`, Best Practices `1.00`, SEO `1.00` across all 29 routes.
- **Local LHCI (`serve-prod.mjs` build):**
  - Desktop `/`: Performance **0.99**, A11y **1.00**, Best Practices **1.00**, SEO **1.00**, LCP **383 ms**, CLS **0.0071**, TBT **102 ms** — **PASS**
  - Desktop `/demo/royal-temple`: Performance **0.62**, A11y **1.00**, Best Practices **1.00**, SEO **1.00**, LCP **375 ms**, CLS **0.0063**, TBT **2,197 ms** (`total-blocking-time > 300 ms` from `Unattributable` CSS filter / SVG paint rasterization on initial envelope mount) — **FAIL (perf/TBT)**
  - Mobile `/`: Performance `[0.70, 0.72, 0.75]`, TBT `[1,314–2,170 ms]` — **FAIL (perf/TBT)**; A11y, BP, SEO, LCP, CLS — **PASS**
  - Mobile `/demo/royal-temple`: Performance `[0.61–0.62]`, TBT `[9,673–9,956 ms]` — **FAIL (perf/TBT)**; A11y, BP, SEO, LCP, CLS — **PASS**
  - Report uploads:
    - Mobile `/`: https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1797080473973-60192.report.html
    - Mobile `/demo/royal-temple`: https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1797080475874-80572.report.html
    - Desktop `/`: https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1797080627474-72230.report.html
    - Desktop `/demo/royal-temple`: https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1797080629387-69997.report.html

### Workers CPU & Secrets Notes
- `docs/reviews/cpu/summary.md`: `0` HTTP 5xx / Error 1102 responses in captured `wrangler tail` events, but warm p50 is `16–17 ms` and cold p99 is `170 ms` due to OpenNext/Next 16 SSR overhead exceeding the 8 ms p99 target.
- Local throwaway Docker Postgres 17 restore drill (`docs/RESTORE.md`) was not run on this Windows machine because `docker`, `pg_dump`, and `gpg` are not installed locally.
- Required GitHub repository secrets for `.github/workflows/db-backup.yml`: `SUPABASE_DB_URL`, `BACKUP_PASSPHRASE`.
