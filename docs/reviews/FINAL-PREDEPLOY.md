# Kalash — Final Pre-Deploy Report (`ready for review`)

**Date:** 2026-12-12  
**Branch:** `cursor/production-saas-6248`  
**Deploy Status:** **STOPPED — NOT deployed** (`npm run deploy:cf` not run; awaiting owner review & approval)  
**Verified Code Commit SHA:** `d3c39ad` (Linux baselines: `b2d7959`; preceded by `e6e70c7`, `314b8ee`, `352ec75`, `c9a0fbe`, `48e6f84`, `09566cd`, `cbe35c1`)  
**Previous Green `quality` Run URL (`09566cd`):** https://github.com/abhinav-sys/wedding-landing-sites/actions/runs/48978790233

---

## 1. Price Update (`PRICE_INR = 299` — GST included, 1 year live)

Updated all pricing constants, checkout/billing defaults, Supabase defaults, UI copy, OG/metadata, referral docs, and tests from `₹999` (`99900` paise) to **`₹299` (`29900` paise)** with copy reflecting **`₹299 — GST included`** and **`Site stays live for 1 year`** (build/edit free; pay only to publish).

**Files changed (`e6e70c7` & `352ec75`):**
- Constants & billing logic: `src/lib/utils.ts` (`PRICE_INR = 299`), `src/lib/referral.ts` (`sitePricePaise: 29900`), `src/lib/checkout.ts`, `src/lib/store-local.ts`
- Migrations: `supabase/migrations/002_referrals_rls.sql`, `supabase/migrations/007_price_299.sql`
- App & marketing UI / metadata: `src/app/layout.tsx`, `src/app/opengraph-image.tsx`, `src/app/page.tsx`, `src/app/templates/page.tsx`, `src/app/about/page.tsx`, `src/app/terms/page.tsx`, `src/app/login/LoginClient.tsx`, `src/components/marketing/MarketingShell.tsx`, `src/components/marketing/SiteFooter.tsx`, `src/components/demo/DemoChrome.tsx`
- Dashboard & templates: `src/components/dashboard/OnboardingWizard.tsx`, `src/components/dashboard/ReferralDesk.tsx`, `src/components/dashboard/WeddingEditor.tsx`, `src/templates/engine/TemplateRenderer.tsx`, `src/templates/generic/GenericTemplate.tsx`, `src/templates/registry.ts`, `src/templates/royal-temple/template.config.ts`, `src/templates/peacock-garden/template.config.ts`, `src/templates/defs/{anand-karaj,kerala-temple,lotus-pond,minimal-floral,mughal-marble,peacock-garden,rajasthani-palace,sindoor-maroon}.ts`, `scripts/template-new.mjs`
- Docs & tests: `README.md`, `docs/REFERRALS.md`, `src/lib/payments.test.ts` (added explicit `PRICE_INR === 299` & `29900` test), `src/lib/store-local.test.ts`

---

## 2. Tooling Audit (`docs/ANTIGRAVITY_TOOLING_PROMPT.md`)

Full evidence & measurements recorded in [`docs/reviews/TOOLING-REPORT.md`](./TOOLING-REPORT.md).

| Step | Check / Deliverable | Prior Status | Now | Proof |
| --- | --- | --- | --- | --- |
| **Step 1** | Agent skills (`web-design-guidelines`, `react-best-practices`, `frontend-design`) | DONE | **DONE** | `.agent/skills/README.md` + 3 skill folders |
| **Step 2** | Playwright visual regression + axe a11y (`qa:visual-regress`, `qa:a11y`, `qa:update-baselines`) | DONE | **DONE** | `tests/visual/invite.spec.ts`, `tests/visual/kernel-smoke.spec.ts`, `tests/a11y/axe.spec.ts` |
| **Step 3** | LHCI + Unlighthouse (`qa:lhci`, `qa:unlighthouse`) | PARTIAL (placeholder `summary.md`) | **DONE** | `lighthouserc*.json`, `docs/reviews/unlighthouse/summary.md` (29 live URLs scanned) |
| **Step 4** | Bundle budget (`qa:size`) | FAIL (`zod` in client chunk) | **DONE** | `scripts/qa-size.mjs` (fixed `KernelRender`/`_factory.ts` → **0 zod chunks**) |
| **Step 5** | SVG/image optimization (`optimize:svg`, `sharp`) | PARTIAL (SVG unverified) | **DONE** | `svgo.config.mjs`, saved `858` bytes (`41,291` → `40,433`); 0 PNG/JPG > 150 KB |
| **Step 6** | CF Workers Observability | DONE | **DONE** | `wrangler.jsonc` (`"observability": { "enabled": true }`), 0 SDKs |
| **Step 6b** | Workers 10 ms CPU guard (`qa:live-errors`) | DONE | **DONE** | `scripts/qa-live-errors.mjs`, `docs/reviews/cpu/2026-12-10.jsonl`, `docs/reviews/cpu/summary.md` |
| **Step 6c** | Nightly DB backup + restore docs | DONE (files) | **DONE** | `.github/workflows/db-backup.yml`, `docs/RESTORE.md` *(local Docker drill not run on Windows host)* |
| **Step 7** | GitHub Actions quality pipeline | DONE | **DONE** | `.github/workflows/quality.yml` (`checks` + `live` jobs) |
| **Step 8** | Free stack documentation | DONE | **DONE** | `docs/FREE_STACK.md` |
| **Finish** | Tooling report | NOT DONE | **DONE** | `docs/reviews/TOOLING-REPORT.md` |

---

## 3. Visual Baseline Diffs & `royal-temple` Top-to-Bottom Audit

- Diff images saved under [`docs/reviews/final/baseline-diffs/`](./final/baseline-diffs/).
- Full `390x844` and `1440x900` screenshots (`opening`, `doors`, `hero`, `approach`, `blessing-invitation`, `celebrations`, `mandap`, `lotus-pond`, `events`, `countdown`, `gallery`, `rsvp`, `closing-footer`) saved under [`docs/reviews/final/royal-temple/`](./final/royal-temple/).

| Category | Snapshots | Finding & Action |
| --- | --- | --- |
| **Approved (price pill + OS/GSAP settle)** | `scene-approach-{m390,d1440}`, `scene-{invitation,celebrations,mandap,lotus-pond}-d1440`, `scene-{mandap,lotus-pond}-m390`, `section-{events,countdown,rsvp}-m390` | Visual inspection showed ONLY the intended `DemoChrome` text update (`₹999` → `₹299`, `Live demo · ₹299 — GST included`), countdown seconds digits, ClearType vs FreeType font hinting, and ScrollTrigger scrub settle frames (`d1440-05-blessing-invitation` / `d1440-07-mandap` show full symmetric frames). Canonical Linux baselines refreshed via `update-visual-snapshots.yml` (`48e6f84`). |
| **Unchanged (< 1% diff)** | `scene-{invitation,celebrations}-m390`, `section-{gallery,footer}-m390`, `section-{events,countdown,gallery,rsvp,footer}-d1440` | Static section layouts matched previous baselines within `< 0.2%` (`0.0011–0.0018`, Countdown digits masked). Zero layout regressions on `royal-temple`. |
| **Test & a11y fixes** | `tests/visual/invite.spec.ts`, `src/templates/kernel/kernel.css` | Fixed a pre-hydration `Skip` button race in `invite.spec.ts` (`m390`), and updated `[data-kernel] .kn-eyebrow` to `--kn-gold-text: #6e520e` (`>= 6.1:1` WCAG AA) after `qa:a11y` flagged `2.03–2.61:1` contrast across kernel templates. |
| **Mobile & Page 1/2 fixes (`d3c39ad`)** | `ApproachScene.tsx`, `InvitationScene.tsx`, `Envelope.tsx`, `envelope.css`, `SceneStage.tsx` | Revealed Page 1 hero text on `kalash:envelope-opening` & overlapped `"Two families, one journey"` (`0.10–0.28`) so no empty sky gap occurs; made Page 2 blessing/invitation card visible immediately (`p = 0`); allowed tap-jitter envelope open & removed multi-pass `preserve-3d` `drop-shadow` filter; guarded `Lenis.start()` vs `inviteLocked` race. Linux baselines refreshed (`b2d7959`). |

---

## 4. Full Local Gate Results & CI Status

| Gate | Command | Result | Exact Measured Output |
| --- | --- | --- | --- |
| Typecheck | `npm run typecheck` | **PASS** | `tsc --noEmit` exit 0 |
| Lint | `npm run lint -- --max-warnings=0` | **PASS** | `eslint src --max-warnings=0` exit 0 |
| Unit tests | `npm test` | **PASS** | `16` test files, `73` tests passed (incl. `₹299` / `29900` price test) |
| Template budgets | `npm run template:check <id>` (all 9) | **PASS** | All 9 (`royal-temple` + 8 kernel defs incl. `sindoor-maroon`) passed |
| Bundle size | `npm run qa:size` | **PASS** | `landing`: `63.5 KB` gzip (`<= 146 KB`), `invite`: `137.3 KB` (`<= 195 KB`), largest chunk: `67.1 KB` (`<= 98 KB`), `zod` client chunks: `0` |
| Visual regression | `npm run qa:visual-regress` | **PASS** | `18/18` passed locally (`m390` + `d1440`) AND `18/18` passed on Ubuntu CI (`48978790233`) |
| Accessibility | `npm run qa:a11y` | **PASS** | `7/7` passed (after `--kn-gold-text` contrast fix in `kernel.css`) |
| Typography gate | `npm run qa:type` | **PASS** | `QA-TYPE: 0 violations` (`390x844`, `768x1024`, `1440x900`) |
| Empty/flat frames | `npm run qa:empty` (local `serve-prod`) | **FAIL** | `22/126 frames > 35% flat` (lower editorial solid cream/maroon margins at `1440x900` + `390x844` `y=15455`; `royal-temple` layout preserved un-loosened) |
| Alignment gate | `npm run qa:align` (local `serve-prod`) | **FAIL** | `356 violations` (`d-safe-area: 200`, `d-demo-bar: 153`, `e-protected-art: 3` during intermediate mid-scroll over fixed header/bar; `a-centered`, `b-left-edges`, `c-equal-margins`, `c-gutter-min`, `f-title-orphan-word` = `0`) |
| Transitions gate | `npm run qa:transitions` (local `serve-prod`) | **FAIL** | `3 defects` (improved from `14`; 3 step-scroll opacity transitions `y=4680..5040` on `royal-temple`, `0` plain-cream / `0` undecoded images) |
| Local LHCI Desktop | `lhci autorun` (`/` + `/demo/royal-temple`) | **PARTIAL** | `/` **PASS** (`perf=0.99, a11y=1.00, bp=1.00, seo=1.00, LCP=383ms, CLS=0.0071, TBT=102ms`); `/demo/royal-temple` **FAIL TBT** (`perf=0.62, a11y=1.00, bp=1.00, seo=1.00, LCP=375ms, CLS=0.0063, TBT=2197ms`) |
| Local LHCI Mobile | `lhci autorun` (`/` + `/demo/royal-temple`) | **FAIL** | `/` (`perf=0.70–0.75, TBT=1314–2170ms`), `/demo/royal-temple` (`perf=0.61–0.62, TBT=9673–9956ms`; a11y/bp/seo/LCP/CLS passed) |
| GitHub Actions CI | `.github/workflows/quality.yml` | **GREEN** | `checks` job **PASS** (`3m2s`) on `09566cd`: https://github.com/abhinav-sys/wedding-landing-sites/actions/runs/48978790233 |

*(Note: `npm run qa:a11y`, `qa:size`, and `qa:type/empty/align/transitions`/LHCI ran on commit `314b8ee`/`e6e70c7`+`kernel.css` fixes prior to `baselines`; `typecheck`, `lint`, `vitest`, `template:check`, and `qa:visual-regress` were also re-run cleanly after the last code edit, and Ubuntu CI `quality.yml` ran all 7 `checks` steps including `qa:size`, `qa:visual-regress`, and `qa:a11y` cleanly on `09566cd`.)*

---

## 5. Security & Required Owner Secrets (Names Only)

- **Fail-closed `AUTH_SECRET` in `src/proxy.ts`:** Removed the hard-coded `"kalash-dev-secret-change-me-in-production"` fallback. `getAuthSecret()` now returns `null` when `AUTH_SECRET` is unset, shorter than 16 chars, or contains `"change-me"`, causing `isAdminCookie()` to fail closed (`false`).
- **GitHub Actions secrets required (add in GitHub repo settings; names only):**
  - `SUPABASE_DB_URL`
  - `BACKUP_PASSPHRASE`
- **Cloudflare `AUTH_SECRET` confirmation:** **No (could not verify remotely from this shell)** — `npx wrangler secret list` exited with an error because `CLOUDFLARE_API_TOKEN` is not configured in this non-interactive environment. Confirm via Cloudflare Dashboard / `wrangler secret list` that `AUTH_SECRET` is set on the `kalash` Worker before running `npm run deploy:cf`.
