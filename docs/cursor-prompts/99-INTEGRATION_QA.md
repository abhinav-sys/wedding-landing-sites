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
# REFERENCE APPENDICES (part of this prompt — read them)

Other files you may open in the repo: `docs/cursor-prompts/ART_ASSET_LIST.md`, `docs/design/royal-temple-v2/README.md` + screenshots, `docs/KALASH_MISSING_FEATURES.md`, `docs/REFERENCE_TEARDOWN.md`.

## SHARED CONTEXT (read first — every track gets this block)

**Product.** Kalash (कलश) sells premium animated Indian wedding-invitation websites at ₹999 per site. A couple picks a template, fills a live editor, pays, and shares `/w/<slug>` with guests on WhatsApp. Owner: Saurabh kumar (GitHub account `abhinav-sys` only — never use any other identity; commit with the repo's existing local git identity).

**Repo.** `C:\Users\Aspire7\Desktop\wedding-landing-sites` (Windows, PowerShell). Base branch: `cursor/production-saas-6248`. Stack: Next.js 16 App Router (**read `node_modules/next/dist/docs/` before using any Next API — this is not the Next you know**; see AGENTS.md), React 19, TypeScript, Tailwind 3, GSAP 3 + ScrollTrigger, Lenis, framer-motion 15, zod 4, Supabase (or the local JSON store `.data/`), vitest, Playwright, deployed to Cloudflare Workers via OpenNext (Node 22 needed for the CF build; local Node is 21.5). Data backend switch is `dataBackend()` in `src/lib/env.ts`; all persistence goes through `src/lib/store.ts` (local + supabase twins).

**Current state (2026-12-08).** `/demo/royal-temple` has strong cinematic art (night diya intro → temple approach → arched invitation → mandap → celebrations → lotus pond) but: dark gaps between scenes, plain cream web-form sections after the scenes, hydration error, 3.4 MB mobile, mobile header overlap. Only `royal-temple` has art; the other 7 template ids are colour themes on a generic layout. Full audit: `docs/KALASH_MISSING_FEATURES.md`. Competitor teardown: `docs/REFERENCE_TEARDOWN.md` (reference site: missingpieceinvites.com).

**Quality bar.** Every 390x844 frame should look like a designed invitation, not a web app. One idea per screen, big calm type, colour-block chapters, art-directed ornaments, slow floaty motion, no dead or dark frames. Beat the reference: first-load ≤ 1.2 MB on mobile, full journey ≤ 2.5 MB, zero hydration errors, WCAG AA contrast, `prefers-reduced-motion` respected, Hindi + English.

**Hard rules (all tracks).**
1. **No secrets.** Never print, log, hard-code or commit keys, tokens, UPI ids that are real, `.env*`, `.dev.vars`. Never commit `.env.local` or `.dev.vars` (both are git-ignored — keep it that way). Use `.env.example` names only.
2. **Legal / originality.** Competitor sites (missingpieceinvites.com etc.) are *pattern* references only: layout rhythm, pacing, motion and typography ideas. Never copy, trace, re-colour or embed their images, illustrations, text, fonts files or Framer code. All art is original or generated for Kalash; list needed art in `docs/cursor-prompts/ART_ASSET_LIST.md` and use a CSS/SVG fallback until it exists (code must render well with the fallback).
3. **Ownership.** Edit only files your track owns (listed in your prompt). If you need a change in a file you don't own, do NOT edit it — write the request to `docs/change-requests/<your-track>.md` and work around it (adapter in your own folder). Shared/frozen files are owned by the foundation track.
4. **Don't touch** payments (`src/lib/payments.ts`, `checkout.ts`, `src/app/api/payments/**`, `src/app/api/weddings/[id]/pay/**`) — a separate Cashfree prompt owns them. Don't change pricing or referral logic.
5. Work only in your git worktree/branch. Commit in small steps with clear messages (`feat(track-name): …`). Do not push, do not open PRs, do not force-push, do not rebase shared branches. Pushing/merging is done by the human via the master prompt.
6. Before finishing: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` must pass (build may need Node 22 for the Cloudflare step only — plain `next build` works on Node 21). Write `docs/track-reports/<track>.md` (what changed, how verified, open issues, screenshots paths).
7. Mobile-first: design and test 390x844 first, then 1440x900. Touch targets ≥ 44x44 px. Inputs ≥ 16 px font. Safe-area insets respected (`env(safe-area-inset-*)`).
8. Never leave debug UI, `console.log`, TODO-less placeholders, or the Next dev badge in screenshots (take screenshots from a production build: `npm run qa:prod`, port from `KALASH_PORT`).
### 99 round-2 checks
- Screenshot every page at 390x844 and 1440x900 and compare with `docs/design/pages/<page>/`; list deviations in `docs/reviews/integration-REPORT.md`.
- Referral gate: logged-out → no referral UI on `/`, `/templates`, `/about`, header, footer; `/dashboard/referrals` → `/login`. Unpaid demo user → no "Refer" nav/card, `/dashboard/referrals` → `/dashboard`, `POST /api/referral/payout` → 403. Paid user → card + page visible. `/?ref=TEST` still sets the cookie silently.
- Templates: `/templates` shows ≥14 cards; every `/demo/<id>` renders without console errors and passes qa:shots (no dark gaps).

---
## ROUND 2 ADDENDUM (overrides anything above where it conflicts)
- **Design direction:** `docs/design/pages/README.md` + `docs/design/pages/<page>/<page>-{mobile,desktop}.jpg` (HTML in `docs/design/pages/_html/`). Match layout, hierarchy, tokens, type and component style for every page you own; pages without a mockup are designed in code to the same visual language (README §Visual language). Real copy/data, never reword legal text.
- **Tool-agnostic:** this prompt runs in Cursor *or* Google Antigravity (see `docs/cursor-prompts/00-MASTER_PROMPT.md` → Who runs what). "Cursor agent" means "your IDE agent". Ignore the Figma link (out of quota).
- **Review gate (mandatory last step):** write `docs/reviews/<track>-REPORT.md` using `docs/reviews/README.md`, with screenshots of each built page at 390x844 and 1440x900 in `docs/reviews/shots/<track>/`, and typecheck/lint/test/build results. Then stop — do not merge, do not push.

