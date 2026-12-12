# KALASH — MASTER PROMPT: run everything in parallel with local Cursor agents

**What this is.** A runbook + shared brief. You (Saurabh, or a coordinating Cursor/Grok chat) follow it top to bottom. One foundation run first, then **five Cursor windows at once** (local agents — NOT Cursor cloud agents), each in its own git worktree, each pasting ONE prompt file. Then merge in a fixed order and run the integration/QA prompt. Nothing here touches payments, the domain, or DNS.

## (a) Shared context — every agent gets this (it is also pasted inside each track prompt)
- Product: Kalash (कलश) — premium animated Indian wedding-invitation websites, ₹999/site. Next.js 16 + GSAP ScrollTrigger + Lenis + Supabase/local store, Cloudflare Workers via OpenNext. Repo: `C:\Users\Aspire7\Desktop\wedding-landing-sites`, base branch `cursor/production-saas-6248`.
- Why: the royal-temple demo has strong art but dark gaps, a plain web-form look after the scenes, a hydration error, 3.4 MB mobile, and only 1 of 8 templates is art-directed. The reference competitor (missingpieceinvites.com, 14 illustrated templates, ₹999–3999) sets the bar for polish — **pattern reference only**. Evidence: `docs/REFERENCE_TEARDOWN.md`, `docs/KALASH_MISSING_FEATURES.md`.
- Quality bar: 390x844 and 1440x900 frames that look designed; no dark/blank frames; first load ≤ 1.2 MB mobile, journey ≤ 2.5 MB; zero hydration errors; WCAG AA; reduced-motion respected; Hindi + English.
- **Design source of truth:** Figma v2 for royal-temple — https://www.figma.com/design/aJUqvlJgOtSpaabaoHNabM (optional for agents that have the Figma MCP; the plan is out of calls, do not edit it). The finished frames **M00 loader → M05 countdown are exported to `docs/design/royal-temple-v2/*.png` with a README of tokens/fonts — the visual track (and anyone touching royal-temple UI) must match those screenshots exactly.** M06–M12 (gallery, family, dress code, RSVP, shagun/UPI, venue map, footer) and the desktop 1440 layouts are specified in writing inside the visual prompt (`01-visual-upgrade.md`).
- Rules for ALL agents: no secrets in code/logs/commits, never commit `.env.local` / `.dev.vars`; GitHub identity `abhinav-sys` only (use the repo's existing git identity; no pushes, no PRs, no force-push); legal — never copy competitor images/illustrations/text/Framer code, original or generated art only (needs listed in `docs/cursor-prompts/ART_ASSET_LIST.md`); edit only files your track owns; ask for out-of-ownership changes via `docs/change-requests/<track>.md`; don't touch payments (`src/lib/payments.ts`, `checkout.ts`, `src/app/api/payments/**`, `src/app/api/weddings/[id]/pay/**`); finish with typecheck + lint + test + build green and a `docs/track-reports/<track>.md`.

## (b) Tracks and strict file OWNERSHIP
| # | Track | Prompt file | Branch / worktree | Port (`KALASH_PORT`) | Owns (only these) |
|---|---|---|---|---|---|
| 0 | **Foundation** (first, then frozen) | `00-FOUNDATION.md` | `track/foundation` → `..\kalash-wt-foundation` | 3000 | `package.json`+lock, config files, `src/app/layout.tsx`, `globals.css`, `src/styles/**`, `src/lib/{schema,themes,demo-data,store,store-local,store-supabase}.ts`, `src/lib/i18n/**`, `src/lib/invite/**` (signatures frozen), `src/components/wedding/WeddingSite.tsx`, `src/app/w/[slug]/page.tsx`, `src/templates/{types,registry}.ts` + template stubs, `supabase/migrations/005*`, `scripts/qa-*`, `docs/cursor-prompts/**` |
| 1 | **Visual** (royal-temple) | `01-visual-upgrade.md` | `track/visual` → `..\kalash-wt-visual` | 3001 | `src/templates/royal-temple/**`, `src/components/{cinematic,royal-temple,effects,demo}/**`, `src/lib/scenes.ts`, `src/styles/royal-temple.css`, `public/templates/royal-temple/**`, `src/app/demo/**`, `tests/visual/royal-temple*`, `docs/design/**` |
| 2 | **Invite features** (logic, i18n, share, music consent, personalisation, tracking, a11y) | `02-invite-features.md` | `track/invite` → `..\kalash-wt-invite` | 3002 | `src/lib/invite/**` (impl.), `src/components/wedding/**` (except `WeddingSite.tsx`), `src/components/invite/**`, `src/lib/{rsvp,calendar,shagun,guest-photos,rate-limit,email,perf}.ts`, `src/app/api/{rsvp,calendar,blessings,guest-photos,shagun-qr,track}/**`, `src/app/media/**` |
| 3 | **Templates** (engine + rajasthani-palace + kerala-temple + 5 token skins) | `03-new-templates.md` | `track/templates` → `..\kalash-wt-templates` | 3003 | `src/templates/engine/**`, `src/templates/<non-royal ids>/**`, `src/templates/generic/**`, `public/templates/<non-royal ids>/**`, `src/components/art/**`, `scripts/optimize-art.mjs`, `docs/ART_SPEC.md` |
| 4 | **Editor / dashboard / guest manager / analytics UI** | `04-editor-dashboard.md` | `track/dashboard` → `..\kalash-wt-dashboard` | 3004 | `src/components/dashboard/**`, `src/app/{dashboard,login}/**`, `src/app/api/{weddings,guests,upload,me,auth}/**` (not `…/pay/**`), `src/lib/auth.ts`, new `src/lib/{guest-links,analytics-report,slug,csv}.ts` |
| 5 | **Marketing / gallery / OG cards / SEO / admin** | `05-marketing-seo-admin.md` | `track/marketing` → `..\kalash-wt-marketing` | 3005 | `src/app/{page.tsx,templates,about,contact,privacy,terms,refunds,not-found.tsx,error.tsx,r,admin,sitemap.ts,robots.ts,opengraph-image.tsx}`, `src/app/w/[slug]/{opengraph-image,twitter-image}.tsx`, `src/components/{marketing,admin}/**`, `src/lib/seo/**`, `src/app/api/admin/**`, `src/lib/business.ts` |
| ∞ | **Integration + QA** (last) | `99-INTEGRATION_QA.md` | `integration` → `..\kalash-wt-integration` | 3000 | everything, fixes only |

Why this is conflict-free: Foundation owns every shared file (tokens, fonts, schema, stores, registry, dispatcher, package.json, i18n common messages, hook contracts) and lands first; Visual consumes behaviour only through `src/lib/invite` hooks and owns the royal-temple folder; Invite owns the hook *implementations* and generic components; Templates owns everything non-royal; Dashboard and Marketing own disjoint route trees. Each track keeps its own tests, messages (`registerMessages("<scope>")`) and report file.

## (c) Setup commands (PowerShell, run from the repo)
```powershell
# 0) One-time: commit the docs pack so every worktree contains the prompts, tokens and screenshots
cd C:\Users\Aspire7\Desktop\wedding-landing-sites
git switch cursor/production-saas-6248
git status --short                      # expect only docs\* untracked; if anything else is dirty, stop and sort it out first
git add docs/cursor-prompts docs/design docs/KALASH_MISSING_FEATURES.md docs/REFERENCE_TEARDOWN.md docs/REFERENCE_UPGRADE_CURSOR_PROMPT.md docs/ROYAL_TEMPLE_QA2_FIX_PROMPT.md docs/CASHFREE_CURSOR_PROMPT.md docs/KALASH_HANDOFF.md
git commit -m "docs: reference teardown, royal-temple v2 design screenshots, parallel Cursor prompts"
# If a `next dev` server from the main folder is still running on :3000, stop it (worktrees use their own ports).

# 1) Foundation worktree (runs alone, first)
git worktree add ..\kalash-wt-foundation -b track/foundation cursor/production-saas-6248
cd ..\kalash-wt-foundation
npm ci
# optional, local only (git-ignored — never commit): Copy-Item ..\wedding-landing-sites\.env.local .env.local
$env:KALASH_PORT = "3000"
cursor .      # or: File > Open Folder in Cursor. Open a NEW local Agent chat.
```
Paste the **entire contents of `docs/cursor-prompts/00-FOUNDATION.md`** into the agent. When it finishes (its report is `docs/track-reports/foundation.md`):
```powershell
cd ..\kalash-wt-foundation; npm run typecheck; npm run lint; npm test; npm run build   # you verify too
cd ..\wedding-landing-sites
git merge --no-ff track/foundation -m "merge: foundation (tokens, schema, i18n, invite hooks, registry, QA tools)"
```
**Then create the five parallel worktrees (all off the merged commit):**
```powershell
cd C:\Users\Aspire7\Desktop\wedding-landing-sites
foreach ($t in @(@('visual','3001'),@('invite','3002'),@('templates','3003'),@('dashboard','3004'),@('marketing','3005'))) {
  git worktree add "..\kalash-wt-$($t[0])" -b "track/$($t[0])" cursor/production-saas-6248
  Push-Location "..\kalash-wt-$($t[0])"; npm ci; Pop-Location
}
git worktree list
```
**Open five Cursor windows (File > New Window > Open Folder), one per worktree, new LOCAL Agent chat in each, and paste exactly one file:**
| Cursor window (folder) | Paste this whole file | Set before running servers |
|---|---|---|
| `kalash-wt-visual` | `docs/cursor-prompts/01-visual-upgrade.md` | `$env:KALASH_PORT="3001"` |
| `kalash-wt-invite` | `docs/cursor-prompts/02-invite-features.md` | `$env:KALASH_PORT="3002"` |
| `kalash-wt-templates` | `docs/cursor-prompts/03-new-templates.md` | `$env:KALASH_PORT="3003"` |
| `kalash-wt-dashboard` | `docs/cursor-prompts/04-editor-dashboard.md` | `$env:KALASH_PORT="3004"` |
| `kalash-wt-marketing` | `docs/cursor-prompts/05-marketing-seo-admin.md` | `$env:KALASH_PORT="3005"` |
Every agent runs `npm run qa:prod` (build + serve on its own port) in a terminal inside its own window and uses `npm run qa:weight` / `npm run qa:shots` against that port. Machine tip: five `next build`s at once are heavy — start the agents together, but stagger production builds if the laptop struggles (8 GB RAM: run at most 3 builds concurrently).
Agents must not push or merge. If an agent says it needs something outside its ownership, it writes `docs/change-requests/<track>.md` — leave those for the integration run.

## (d) Dependency and merge order
Dependencies: Foundation → {Visual, Invite, Templates, Dashboard, Marketing} (all independent of each other) → Integration. Soft couplings are resolved in integration through change requests (Templates swapping in Invite's generic components; Dashboard/Invite `/api/track`; Marketing's `buildInviteMetadata`).
**Merge order (smallest blast radius first, biggest visual churn last):** Invite → Dashboard → Marketing → Templates → Visual → Integration. Per track, when its report says done and you've looked at its screenshots:
```powershell
# example for invite; repeat for dashboard, marketing, templates, visual in that order
cd C:\Users\Aspire7\Desktop\kalash-wt-invite
git rebase cursor/production-saas-6248          # branch is local & unpushed; replays only this track's commits on the latest base
npm ci; npm run typecheck; npm run lint; npm test; npm run build
cd ..\wedding-landing-sites
git merge --ff-only track/invite                # fast-forward; base now includes the track
```
Conflict policy: conflicts should only occur in `docs/track-reports/*` or lockfiles. If a source file outside the owner's list conflicts, the track broke the rules: keep the **owner's** version (`git checkout --ours/--theirs` as appropriate), re-apply the other track's intent via a change request, and note it. Never resolve by deleting another track's code.
After all five are merged:
```powershell
git worktree add ..\kalash-wt-integration -b integration cursor/production-saas-6248
cd ..\kalash-wt-integration; npm ci; $env:KALASH_PORT="3000"; cursor .
```
Paste `docs/cursor-prompts/99-INTEGRATION_QA.md`. When it passes: `cd ..\wedding-landing-sites; git merge --ff-only integration`. **Pushing to GitHub / PR #1 is a separate decision for Saurabh** (it publishes the work).
Cleanup later: `git worktree remove ..\kalash-wt-<name>` and `git branch -d track/<name>` once merged.

## (e) Final integration + QA prompt
The full text is `docs/cursor-prompts/99-INTEGRATION_QA.md` (included below). Summary of what it proves, on a production build, at **390x844 and 1440x900**: `qa:shots` gaps `[]` for `/`, `/templates`, `/demo/royal-temple`, `/demo/rajasthani-palace`, `/demo/kerala-temple`, `/demo/peacock-garden`, a personalised `/w/<slug>?to=Rohan%20Sharma`, dashboard guests + insights; `qa:weight` first load ≤ 1.2 MB / journey ≤ 2.5 MB (marketing ≤ 0.8 MB) with `hydrationErrors: []`; tests, typecheck, lint, build green; E2E create → guests → personalised link → RSVP → export → insights; OG image 200 PNG; Cloudflare preview smoke test if Node 22 is available.

## Art is the long pole
Code must render beautifully with CSS/SVG fallbacks while new art is produced. Generate assets from `docs/cursor-prompts/ART_ASSET_LIST.md` in parallel (royal-temple v2 sprites first, then Rajasthani-palace, then Kerala-temple), drop them into `public/templates/<id>/…`, run the art build, and re-run `qa:weight`.

## Things only you can do (not in any prompt)
Domain (kalash.online), Cashfree KYC and the Cashfree switch (`docs/CASHFREE_CURSOR_PROMPT.md`, PARKED for now (no payment gateway in this phase; existing manual UPI flow stays as is), run it later — it edits the payment files no track touches), pushing/merging PR #1, buying licences for music/fonts if you choose paid ones.


---
## Full text of the final integration + QA prompt (also saved as `99-INTEGRATION_QA.md`)

# FINAL — INTEGRATION + QA (runs LAST, after every track is merged)

Branch/worktree: `integration` → `..\kalash-wt-integration` off the merged `cursor/production-saas-6248`.

## Goal
Make the merged result coherent and prove it: one app, no regressions, every acceptance check green on a **production build**, with screenshots and numbers in a report.

## Ownership
Everything — but only to fix integration problems (type errors after merge, duplicated components, wiring, flaky tests). No new features, no redesign. Write notable fixes as small commits `fix(integration): …`.

## Steps
1. `git status` clean; `npm ci`; `npm run typecheck && npm run lint && npm test` — fix merge fallout only.
2. **Wire the pending change requests**: read every `docs/change-requests/*.md` and apply them (e.g. swap `src/templates/generic/` sections to `src/components/invite/*`; hook `/api/track`; use `maxGuests`; add any store method a track asked for). Delete resolved request files.
3. Cross-track checks: royal-temple uses only `src/lib/invite` hooks; `/w/<slug>?g=<token>` shows the greeting in all three template families (royal-temple, engine skins, generic); language toggle changes every visible string in royal-temple (Hindi keys complete); the share/music/calendar/live-stream/RSVP behaviours from track 02 are actually reachable from track 01's UI (hero music button, events "Add to calendar", RSVP success, footer share).
4. Production build + serve: `npm run qa:prod`, port from `KALASH_PORT` (set `AUTH_SECRET` to a throwaway value for local run; never print real secrets).
5. **Screenshots** with `npm run qa:shots` for these URLs (390x844 and 1440x900; output under `qa-out/final/<name>/`): `/`, `/templates`, `/demo/royal-temple`, `/demo/rajasthani-palace`, `/demo/kerala-temple`, `/demo/peacock-garden`, a created local invite `/w/<slug>?to=Rohan%20Sharma`, `/dashboard`, `/dashboard/<id>/guests`, `/dashboard/<id>/insights`. Every `report.json` must have `gaps: []`. View each sheet by eye; list anything off.
6. **Weight/hydration** with `npm run qa:weight` per invite URL: royal-temple first load ≤ 1.2 MB, journey ≤ 2.5 MB; engine skins ≤ 1.2 MB; marketing ≤ 0.8 MB; `hydrationErrors: []` everywhere; zero console errors.
7. Accessibility spot checks: keyboard-only walkthrough of `/demo/royal-temple` (loader → RSVP submit → share), reduced-motion run, Hindi run (`?lang=hi`), 200% zoom, 360x740 and 1920x1080 no-break.
8. Functional E2E (local store): create invite → add guests → personalised link → RSVP → dashboard totals → CSV export → insights views; OG image URL returns 200.
9. Cloudflare: with Node 22 (`scripts/fetch-node22.ps1`) run `npm run preview` (OpenNext) and smoke-test `/`, `/demo/royal-temple`, `/w/<slug>/opengraph-image`; if it can't run, say so — don't claim it works.
10. Write `docs/track-reports/integration.md`: table of acceptance checks (PASS/FAIL + evidence path), measured weights, list of known issues, and the exact commands to reproduce. Commit. **Do not push; do not deploy; do not touch payments, domain or DNS.**

## Done when
All checks PASS or have a documented, accepted exception; `git log --oneline` shows only integration fixes on top of the merged tracks; report committed.

---
## ROUND 2 — Who runs what (two builder tools; supersedes "five Cursor windows")
Planning, prompts and review are done in the Grok chat. **Cursor and Google Antigravity are the only builders.** Each track runs in exactly one tool, in its own worktree and port, and the agent stays inside its owned files (Ownership section of its prompt). Out-of-ownership needs → `docs/change-requests/<track>.md`. Tools never open each other's worktrees.

| Track | Tool | Prompt to paste | Worktree / branch | Port |
|---|---|---|---|---|
| 00 Foundation (first, alone) | Cursor | `docs/cursor-prompts/00-FOUNDATION.md` | `..\kalash-wt-foundation` / `track/foundation` | 3000 |
| Page audit (read-only, any time) | Antigravity | `docs/antigravity-prompts/01-page-audit.md` | `..\kalash-wt-audit` / `track/audit` | 3010 |
| 01 Visual (royal-temple) | Cursor | `docs/cursor-prompts/01-visual-upgrade.md` | `..\kalash-wt-visual` / `track/visual` | 3001 |
| 02 Invite features | Cursor | `docs/cursor-prompts/02-invite-features.md` | `..\kalash-wt-invite` / `track/invite` | 3002 |
| 04 Editor / dashboard / referral gate | Cursor | `docs/cursor-prompts/04-editor-dashboard.md` | `..\kalash-wt-dashboard` / `track/dashboard` | 3004 |
| 03 Templates (14 skins) | Antigravity | `docs/antigravity-prompts/03-templates.md` | `..\kalash-wt-templates` / `track/templates` | 3003 |
| 05 Marketing / public pages / referral removal | Antigravity | `docs/antigravity-prompts/05-marketing.md` | `..\kalash-wt-marketing` / `track/marketing` | 3005 |
| 99 Integration QA (after merges) | Cursor | `docs/cursor-prompts/99-INTEGRATION_QA.md` | main folder | 3000 |

Why this split: 01/02 share the invite contract (`src/lib/invite`) and 04 is the app shell — keeping them in one tool keeps the tightly coupled work together; 03 and 05 are self-contained route/folder trees (templates, public pages).
- **Before the five tracks start**, commit the round-2 docs on the base branch so every worktree has them: `git add docs/design/pages docs/cursor-prompts docs/antigravity-prompts docs/reviews docs/audit` then `git commit -m "docs: round-2 page designs, prompts, review gate"` (worktrees created after this commit).
- Each worktree: `npm ci` (or copy node_modules), Node 22 (`scripts/fetch-node22.ps1`), `$env:KALASH_PORT="<port>"`, run dev/QA only on that port.
- **Review gate:** every track ends with `docs/reviews/<track>-REPORT.md` (template in `docs/reviews/README.md`) and stops. Merge only after review, in the order Invite → Dashboard → Marketing → Templates → Visual → Integration.
- Referral rule (product): referral UI only for logged-in users with ≥1 paid wedding (04 builds the gate + API 403s; 05 removes all public mentions; `?ref=` capture stays silent).

