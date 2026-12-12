# Foundation track report

**Branch:** `track/foundation`  
**Worktree:** `C:\Users\Aspire7\Desktop\kalash-wt-foundation`  
**Base:** `cursor/production-saas-6248` @ `2bfbe42` (docs pack)  
**Head:** `7487183`  
**Date:** 2026-12-08  

## Git log (track)

```
7487183 feat(foundation): F6-F9 template registry, demo data, QA scripts, deps (papaparse, libphonenumber-js)
344d91d feat(foundation): F4 i18n scaffold and F5 invite headless contracts
6dd8742 feat(foundation): F3 guests/analytics persistence, slug aliases, migration
0767886 feat(foundation): F2 additive wedding/guest/analytics schema fields
8f96a46 feat(foundation): F1 tokens, Cinzel label font, base CSS helpers
```

Docs commit on base (Phase 0): `2bfbe42318520b5511351b1d712aeb969daeafe4`

## What landed

### New files / exports
- `src/styles/kalash-tokens.css`, `src/styles/base.css` — `--kt-*` tokens + a11y/arch helpers
- Tailwind `kt.*` colour / radius / shadow / ease / font extensions
- Layout: plain **Cinzel** (`--font-cinzel-label`); `preload:false` on non–royal-temple families
- Schema: additive event/wedding fields, `GuestRecord`, `AnalyticsEvent`, `previousSlugs`, `editTokenHash`
- `supabase/migrations/005_guests_analytics.sql`
- Store APIs: guests CRUD, tokens, slug aliases, analytics (+ unit tests)
- `src/lib/i18n/**` — `createT`, `registerMessages`, common en/hi
- `src/lib/invite/**` — frozen contracts + thin hooks (`InviteProvider`, countdown/rsvp/share/music/calendar/track)
- `src/templates/**` — registry, types, GenericTemplate extract, 8 template stubs
- `src/lib/seo/invite-metadata.ts` — `buildInviteMetadata`
- `scripts/qa-{shots,weight}.mjs`, `scripts/serve-prod.mjs` + npm `qa:*` scripts
- Deps: `libphonenumber-js`, `papaparse`, `@types/papaparse`

### Behaviour notes
- `/w/[slug]` resolves `?to=` / `?g=` / `?lang=`, guest open tracking, previous-slug → 301
- `WeddingSite` is a thin dispatcher (`InviteProvider` + dynamic template module)
- No payments / Cashfree changes; `.env.local` / `.dev.vars` never committed

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS (38) |
| `npm run build` | PASS |
| `qa:weight` (budgets 1.2 / 2.5 MB) | FAIL (expected; budgets already breached pre-track) |
| `qa:shots` | Sheets written; exit 1 due to pre-existing dark-gap frames |

### Weight (390×844 cold)

| | First load | Journey | Fonts | Hydration |
|---|---|---|---|---|
| **Before** (base @ `:3002`) | **2.57 MB** / 66 req | 4.2 MB / 113 req | 0.38 MB | 1× React #418 |
| **After** (foundation @ `:3000`) | **2.74 MB** / 74 req | 4.1 MB / 110 req | 0.29 MB | **none** |

- Fonts improved (~90 KB) via `preload:false` + Cinzel label swap.
- First-load **+0.17 MB** vs pre-track (image/script chunk variance under dynamic template import). Journey slightly better. **Known issue:** first-load not ≤ baseline; Visual/perf tracks should claw this back.
- Absolute budget failures expected until Visual track.

### Screenshots

- `C:\Users\Aspire7\Desktop\kalash-wt-foundation\qa-out\royal-temple\sheet-m.jpg`
- `C:\Users\Aspire7\Desktop\kalash-wt-foundation\qa-out\royal-temple\sheet-d.jpg`
- Report: `qa-out/royal-temple/report.json` (7 dark-gap frames — known cinematic seam issue, not introduced here)

## Open issues
1. First-load weight +170 KB vs baseline (see above).
2. Dark gaps between cinematic scenes still flagged by `qa:shots` (pre-existing).
3. `/api/track` not implemented yet (track 02); `useTrack` swallows 404s.
4. Template modules load async → brief “Loading invitation…” flash on client.

## Merge status

**STOP — merge of `track/foundation` into `cursor/production-saas-6248` awaits user OK.**  
No push. No parallel worktrees created.
