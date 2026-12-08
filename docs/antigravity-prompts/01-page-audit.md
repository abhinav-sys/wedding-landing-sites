# Antigravity — Page audit (read-only; change NO app code)
Worktree `..\kalash-wt-audit` (branch `track/audit`, off the latest base), port 3010. You may only create files under `docs/audit/` and `scripts/audit/` (or keep the script in `docs/audit/`). Never edit `src/**`, configs or package files. No pushes, never read or print `.env.local`/`.dev.vars` values.

## Setup
Node 22 (`scripts/fetch-node22.ps1` if needed). `npm ci`. `$env:KALASH_PORT="3010"; npx next dev -p 3010` (demo login is allowed in dev). Playwright is already a devDependency (`@playwright/test`).

## Routes (from `src/app/**`; re-list with a glob and add any new ones)
Public: `/`, `/templates`, `/templates/<id>` (if it exists), `/about`, `/contact`, `/privacy`, `/terms`, `/refunds`, `/login`, `/demo/<every template id in src/lib/schema.ts TEMPLATE_IDS>`, `/w/demo-royal-temple`, `/w/demo-lotus-pond`, `/w/<an unpaid slug>` (unpublished state), `/r/TESTCODE` (must redirect to `/` silently), a 404 URL, `/dev/type-specimen`.
Logged in (POST `/api/auth/demo` from the page with `{}` → demo customer): `/dashboard`, `/dashboard/new` (if present), `/dashboard/<id>`, `/dashboard/<id>/rsvps`, `/dashboard/<id>/wall`, `/dashboard/referrals` (record whether it is reachable for an unpaid user — it must not be).
Admin: `/admin` with the admin user (demo login with the admin user's email read from `.data/db.json` inside the script; never print it).

## Capture
For each route at **390x844 (isMobile)** and **1440x900**: viewport screenshot + full-page screenshot (cap 6000px; for `/demo/*` and `/w/*` take viewport + 4 scroll positions instead). Save to `docs/audit/shots/<route-slug>-{m,d}[-full].jpg`. Record HTTP status, final URL, console/page errors, hydration warnings, horizontal overflow (`scrollWidth > innerWidth`).
Prior captures from 8 Dec 2026 exist in `docs/audit/shots-2026-12-08/` — compare.

## Score
For every route: premium feel 1–10 (10 = Aman/Sabyasachi-level luxury + top SaaS polish), then the specific issues (typography, spacing, contrast, alignment, empty states, broken/blank art, dark gaps, overflow, loading jank, inconsistency with `docs/design/pages/<page>/`). Also check: **no referral content on public pages** (`/`, header, footer, `/templates`, `/about`) and none in the dashboard for unpaid users.

## Output
`docs/audit/PAGE_AUDIT.md`: table route | m score | d score | top 3 issues | matching mockup | owner track (03/04/05/01), then per-route detail with screenshot paths, then a prioritised fix list per track. Then write `docs/reviews/audit-REPORT.md` (template in `docs/reviews/README.md`) and stop. Commit locally on `track/audit` only.
