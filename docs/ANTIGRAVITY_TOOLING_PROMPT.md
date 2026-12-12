# Kalash — Quality Tooling Setup (run NOW)

Pause the polish run (`docs/ANTIGRAVITY_NEXT_PROMPT.md`, last pushed commit = Item 4). Do this tooling run first, end to end. When it is green, resume the polish from Item 5; from then on every polish item must pass the CI added here before it counts as done.

You are working in `E:\UserData\Desktop\wedding-landing-sites` (repo github.com/abhinav-sys/wedding-landing-sites, branch `cursor/production-saas-6248`). Goal: wire free, open-source quality tooling so every push is checked automatically and design/perf regressions can never slip through again. Do every step end to end, in order. Do not ask questions; pick the sensible default and write it in the report.

## Hard rules
- 100% free. No paid plans, trials, or services that need a card. All new packages go in `devDependencies` (nothing may add bytes to the client bundle).
- Personal GitHub `abhinav-sys` only. Never touch `inchbrick_backend` or any other folder outside this repo.
- Never commit `.env.local`, `.dev.vars`, tokens or keys. If a secret is ever needed, stop and list it in the report; Abhinav adds it himself.
- Do NOT loosen any threshold in this file or the qa gates from the previous prompt (`qa:empty`, `qa:align`, `qa:transitions`, `qa:type`). If something fails, fix the site, not the gate.
- Do not change visual design in this run except where a new check exposes a real defect; list every such fix with before/after screenshots at 390x844 and 1440x900.

## Step 1 — Agent skills (better design sense for you)
1. Clone https://github.com/vercel-labs/agent-skills and https://github.com/anthropics/skills into a temp folder (not inside the repo).
2. Copy into `.agent/skills/` in this repo only these: Vercel's web design guidelines skill and React/Next.js best-practices skill, and Anthropic's `frontend-design` skill. Keep each skill's own folder + `SKILL.md` and its LICENSE file.
3. Add `.agent/skills/README.md` listing each skill, source repo and commit hash.
4. Read all three skills fully and follow them for every UI change from now on.

## Step 2 — Playwright visual regression + accessibility
1. Use the existing Playwright setup (add `@playwright/test` if missing) and add `@axe-core/playwright`.
2. Create `tests/visual/invite.spec.ts`:
   - Two projects: `m390` (390x844, deviceScaleFactor 2, mobile UA, touch) and `d1440` (1440x900).
   - Visit the live-equivalent local server (`npm run build && npm run start`), open the envelope, then scroll to every scene (`[data-scene]` anchors) and to the countdown, RSVP, events, gallery and footer. At each stop wait for GSAP/Lenis to settle (no running tweens, `document.fonts.ready`), then `expect(page).toHaveScreenshot(name, { maxDiffPixelRatio: 0.01, animations: 'disabled' })`.
   - Mask only truly dynamic content (countdown digits). Nothing else.
3. Create `tests/a11y/axe.spec.ts`: run axe on the invite page (after envelope open), the landing page, login and dashboard (logged-out views). Fail on any `serious` or `critical` violation.
4. Scripts: `qa:visual-regress`, `qa:a11y`, and `qa:update-baselines` (updates snapshots; only to be run deliberately, with the reason written in the report and baseline images committed).

## Step 3 — Lighthouse CI + Unlighthouse
1. Add `@lhci/cli`. Create `lighthouserc.json` that runs 3 times each, mobile and desktop presets, against `https://kalash.kalash-weddings.workers.dev/` and the live invite route. Assertions (error level):
   - performance >= 0.80 mobile, >= 0.90 desktop
   - accessibility >= 0.95, best-practices >= 0.95, seo >= 0.95
   - largest-contentful-paint <= 2500ms, cumulative-layout-shift <= 0.05, total-blocking-time <= 300ms
   Upload to `temporary-public-storage` (free) and save the report links.
2. Add `unlighthouse` as devDependency with script `qa:unlighthouse` scanning the live site; save output to `docs/reviews/unlighthouse/` (gitignored except a summary.md you write).
3. Script `qa:lhci`.

## Step 4 — Bundle budget
1. Add `size-limit` + `@size-limit/file`. Budget the built client JS: invite route first-load JS <= 200 KB gzip, landing <= 150 KB gzip, any single chunk <= 100 KB gzip.
2. Run it. The known 435 KB zod chunk must disappear from the client (keep zod server-only or replace client-side validation with a tiny hand-written check). Record before/after sizes.
3. Script `qa:size`.

## Step 5 — SVG/image optimisation
1. Add `svgo` with `svgo.config.mjs` (keep `viewBox`, keep IDs used by CSS/GSAP, multipass).
2. Script `optimize:svg` over `public/**/*.svg`. Run it once, then run `qa:visual-regress`: zero visual diff allowed. Report total KB saved.
3. For raster art, convert any PNG/JPG over 150 KB to AVIF/WebP with `sharp` (devDependency) keeping a fallback; same zero-diff rule.

## Step 6 — Free error visibility
Enable Cloudflare Workers Logs (free) by adding `"observability": { "enabled": true }` to the wrangler config. Do NOT add Sentry or any SDK that runs in the Worker (10 ms CPU limit).

## Step 6b — Workers 10 ms CPU guard (live)
1. Add script `qa:live-errors` (Node, no new deps): send 60 sequential GET requests to each live route (`/`, the live invite route, `/login`, `/dashboard`, `/pricing` if it exists) on `https://kalash.kalash-weddings.workers.dev`. Fail if ANY response is not 2xx/3xx or the body contains `1102` / `Worker exceeded` / `Internal Server Error`. Print a per-route tally.
2. While it runs, capture `npx wrangler tail kalash --format json` to `docs/reviews/cpu/<date>.jsonl`. If the events expose CPU time, write p50/p99 CPU per route to `docs/reviews/cpu/summary.md` and fail if p99 > 8 ms. If they don't, take a screenshot of the Cloudflare dashboard Worker metrics (CPU time) and put it in the report.
3. Rule for all future work: any new server feature (editor, OG images, payments) must pass `qa:live-errors` after deploy before it counts as done.

## Step 6c — Free nightly database backup
Supabase free has no downloadable backups, so add `.github/workflows/db-backup.yml`:
- Schedule daily 02:30 IST (`cron: '0 21 * * *'` UTC) + `workflow_dispatch`.
- Install the Postgres 17 client, run `pg_dump "$SUPABASE_DB_URL" --no-owner --no-privileges -Fc`, then encrypt it with `gpg --symmetric --cipher-algo AES256 --batch --passphrase "$BACKUP_PASSPHRASE"`. Only the encrypted `.gpg` file is uploaded as an artifact (retention 14 days). Never upload or log the unencrypted dump: the repo may become public.
- Secrets `SUPABASE_DB_URL` and `BACKUP_PASSPHRASE` come from GitHub repo secrets. Do NOT create or paste them yourself; list them in the report for Abhinav to add. The workflow must skip with a clear message if they are missing.
- Write `docs/RESTORE.md`: exact steps to decrypt and `pg_restore` into a fresh free Supabase project, and do one restore drill into a throwaway local Postgres (Docker) using a test dump, not production data.

## Step 7 — GitHub Actions (free minutes, keep it lean)
Create `.github/workflows/quality.yml`:
- Triggers: push and pull_request on `cursor/production-saas-6248` and `main`, plus `workflow_dispatch`. `concurrency` cancels older runs.
- Job `checks` (ubuntu-latest, Node 22, npm cache, Playwright browser cache): `npm ci` -> typecheck -> lint -> test -> build -> `qa:size` -> start server -> `qa:visual-regress` -> `qa:a11y`. Upload Playwright report + diffs as artifacts on failure.
- Job `live` (only on `workflow_dispatch` or push to the main deploy branch, after `checks`): `qa:lhci` + `qa:live-errors` + the four live gates (`qa:empty`, `qa:align`, `qa:transitions`, `qa:type`) against the live URL. Upload reports.
- No secrets required. Timeouts: 20 min per job.

## Step 8 — Free stack doc
Write `docs/FREE_STACK.md`: every service/tool we use, its free-tier limits and what happens when we hit them — Cloudflare Workers Free (requests/day, 10 ms CPU), Supabase Free (DB size, auto-pause after inactivity and how we prevent it for free), GitHub Actions free minutes, LHCI temporary storage. Use https://github.com/ripienaar/free-for-dev to note one free fallback for each. Check limits on the official pricing pages and link them.

## Finish
1. Run everything locally: typecheck, lint, test, build, `qa:size`, `qa:visual-regress`, `qa:a11y`, `qa:lhci`, `qa:live-errors`, all four gates. All must pass.
2. Commit in small logical commits, push to `cursor/production-saas-6248`, confirm the `quality` workflow run is green on GitHub (paste the run URL).
3. `npm run deploy:cf`, then re-run `qa:lhci` against live.
4. Write `docs/reviews/TOOLING-REPORT.md`: what was added, every script, before/after bundle sizes, SVG KB saved, Lighthouse scores (mobile + desktop, with report links), any site defects the new checks found and how you fixed them (before/after screenshots at 390 and 1440), and the secrets Abhinav must add in GitHub, the live error tally and CPU numbers, and anything you could not do and why. No claims without a command output or link proving it.
