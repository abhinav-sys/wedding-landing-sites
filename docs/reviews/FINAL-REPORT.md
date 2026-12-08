# Kalash end-to-end autopilot — FINAL REPORT

**Branch:** `cursor/production-saas-6248` (local only; not pushed)  
**Date:** 2026-12-08  
**Scope:** Merge visual → royal-temple fixes → marketing → dashboard → invite features → QA

## Done

### Phase 1 — Merge
- Foundation already present; merged `track/visual` cleanly (`5f23ab5`).
- Docs/mocks committed (`4eba916`).

### Phase 2 — Royal-temple invite
- Live i18n lookup + eager `registerRoyalTempleMessages()` — no raw `rt.*` keys (Playwright assertion added).
- Loader uses transparent SVG kalash (PNG had opaque box).
- Marigold garlands gutter-only, behind content.
- Event CTAs stack full-width on mobile.
- Compact RSVP (event chips + one guest count + one meal).
- Demo header offset vs chrome; hydration idle loader retained.

### Phase 3 — Public site
- Parchment/maroon marketing shell, landing, templates, policies, 404.
- Public referral copy removed; silent `?ref=` / `recordReferralClick` kept.
- Only `royal-temple` listed (`listed: true`); other templates remain in code, unlisted.

### Phase 4 — Dashboard + editor
- Light parchment console + maroon sidebar / mobile tabs.
- Login split art/form; `/dashboard/new` onboarding; paid/unpaid home KPIs.
- `canUseReferrals` + page redirect + payout `403 referrals_locked`.
- Manual UPI pay flow untouched (no Cashfree).

### Phase 5 — Invite features
- Guest personalisation, LanguageToggle, ShareBar, music consent, `/api/track`, RSVP v2 (deadline/editToken/email stub), generic peacock slices.
- Skipped Cashfree; shagun/manual UPI invite gifts kept.

### Phase 6 — QA
- No pending `docs/change-requests/`.
- Screenshots in `qa-out/final/` (390 + 1440).
- `KALASH_FORCE_LOCAL=1` on `qa:serve` for local seed screenshots (paid demo user).

## Left / exceptions

| Item | Notes |
|------|--------|
| Weight budgets | Royal-temple first load **~2.25 MB** (budget 1.2); journey **~3.68 MB** (budget 2.5). Hydration errors: none. Marketing first load **~1.2 MB** (budget 0.8). Needs further art/JS cuts. |
| Template count | Spec/mocks mention 14 templates; product rule is **royal-temple only listed**. |
| Invite I6–I7 / I9 | Full GenericVenue/VALARMs, Story/Family/Dress/Gallery generics, invite Playwright suite incomplete (see `docs/track-reports/invite.md`). |
| Dashboard D3–D7 | Guest CSV import, insights, account, full editor icon-rail polish deferred. |
| `/templates/[id]` | Not built; demos via `/demo/royal-temple`. |
| Cloudflare OpenNext | Not verified (Node 22 preview not run). |
| RSVP screenshot | Captures RSVP chapter hero; form sits below fold on 390. |

## Test / build results

| Check | Result |
|-------|--------|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS — **53** tests / 12 files |
| `npm run build` | PASS |
| `qa:shots` (royal-temple) | PASS — `gaps: []` (phase1 run) |
| `qa:weight` royal-temple | FAIL budgets (numbers above); `hydrationErrors: []` |
| `qa:weight` landing | FAIL first-load 1.2 > 0.8 MB |

## Weight numbers (mobile 390)

- `/demo/royal-temple`: firstLoad **2.25 MB** (images 1.48), journey **3.68 MB**
- `/`: firstLoad **1.20 MB**, journey **1.22 MB**

## Final screenshots

All under `qa-out/final/` at 390 and 1440:

- `landing-*`, `templates-*`, `royal-temple-top-*`, `royal-temple-events-*`, `royal-temple-rsvp-*`
- `login-*`, `dashboard-*`, `editor-*`, `referrals-paid-*`, `404-*`

## Commit list (this autopilot stretch)

```
32abb96 feat(invite): headless guest/RSVP/share/music/track + a11y
ba9f793 feat(dashboard): parchment console, editor polish, paid referral gate
eb8c398 fix(royal-temple): i18n, loader SVG, garlands, RSVP, mobile event CTAs
39425dd feat(marketing): premium public pages, royal-temple-only listing, strip public referrals
5f23ab5 merge: track/visual royal-temple v2 rebuild
4eba916 docs: round-2 page mocks, antigravity prompts, and prompt addenda
(+ follow-up commit: QA force-local, login contrast, final report)
```

Earlier on branch: foundation merge `991045f` and visual track commits `3a621ae`…`29500cb`.
