# TRACK 4 — EDITOR, DASHBOARD & GUEST MANAGER (the SaaS around the invite)

Branch/worktree: `track/dashboard` → `..\kalash-wt-dashboard`. Starts after Foundation is merged. Parallel with 01, 02, 03, 05.

## Goal
Take a couple from "I picked a template" to "my guests have personalised WhatsApp links and I can watch RSVPs and views" in under 10 minutes, on a phone. Needs: onboarding with live preview, a guest-list manager with personalised links + WhatsApp send, RSVP management with totals + export, slug picker with live availability, share/QR, analytics view, media upload polish, account/data controls.

## Ownership
`src/components/dashboard/**`, `src/app/dashboard/**`, `src/app/login/**`, `src/app/api/{weddings,guests,upload,me,auth}/**` **except** `src/app/api/weddings/[id]/pay/**` (payments are frozen), `src/lib/auth.ts`, new `src/lib/{guest-links,analytics-report,slug,csv}.ts` (+ tests), `tests/visual/dashboard-*.spec.ts`, `docs/track-reports/dashboard.md`. Not allowed: store files and schema (Foundation already provides `listGuests, createGuests, updateGuest, deleteGuest, getGuestByToken, recordAnalytics, analyticsSummary`), invite components, templates, marketing, admin, payment code. Consume design tokens (`--kt-*`) — the dashboard keeps its current dark "Kalash console" look but aligns spacing, radii, focus and type with the tokens; do not restyle invites.

## Tasks

### D1 — Onboarding (P0)
`/dashboard/new` flow (replace the inline `CreateWeddingForm` usage on `/dashboard` with a link/CTA but keep the component working): Step 1 pick template (grid with live thumbnails from `meta.previewCard`, filters by religion/price tier/colour, "Preview demo" opens `/demo/<id>` in a sheet/iframe); Step 2 names (EN + optional Hindi), date, city; Step 3 "See your invite" — opens the editor with a **sample-filled live preview using their names** and a 6-item checklist (Basics · Events · Family · Story & photos · RSVP & venue · Publish) with progress %. Mobile-first: bottom action bar, no horizontal scroll, preview as a full-screen overlay with swipe-down to close.

### D2 — Editor upgrades (P1)
Extend `WeddingEditor.tsx` steps (current: Basics, Events, Story & Gallery, Venue & RSVP, Template & Pay — keep Pay untouched) with the new schema fields: Hindi names, family (both sides), story milestones (add/reorder/delete), dress code + swatch picker, travel notes, things to know, hashtag/Instagram, RSVP deadline & default max guests, live-stream link, privacy (noindex default on; optional passcode — hash client-side? NO: send plaintext over HTTPS to the API, hash with `jose`/`crypto.subtle` PBKDF2 server-side; never store plaintext), language (`en|hi|both`). Autosave (debounced 1.2s, optimistic, "Saved ✓" / "Saving…" indicator, retry on failure, `beforeunload` guard). Image upload: crop to 3:4 / 16:9 with focal-point picker, strip EXIF (canvas re-encode), generate dominant-colour placeholder, max 12 MB in → ≤ 400 KB AVIF/WebP out (`browser-image-compression`), progress bar. Audio: choose from a **built-in royalty-free list** (`docs/music-library.md` with licence per track; ship none that aren't licensed — the list may be empty with the upload path working) or upload MP3 ≤ 6 MB.

### D3 — Guest list manager (P0)
`/dashboard/[id]/guests`: add guest (name, phone, group: family/friends/colleagues, max guests, language), **CSV/paste import** (`papaparse`; columns name, phone, group, max_guests; phone normalised to E.164 with `libphonenumber-js`, default country IN; dedupe; preview table with row errors; max 500 rows), edit/delete, bulk select. Each guest gets a personalised link `https://<host>/w/<slug>?g=<token>`. Per guest actions: **Send on WhatsApp** (`https://wa.me/<number>?text=<localised template with {name} and link>`; message template editable with live preview, EN/HI), **Copy link**, **QR**. Bulk: "Send to next 10" opens wa.me tabs sequentially with a 1-click-per-guest queue UI (never auto-send; WhatsApp has no bulk API — do not scrape or automate). Status per guest: not sent / sent (manual toggle) / opened (`openedAt`) / RSVP'd (yes/no, guests). Filters + search + counts. Export CSV (guests + status).

### D4 — RSVP management (P1)
Upgrade `/dashboard/[id]/rsvps`: summary cards (total headcount, attending, declined, pending vs guest list, meal split veg/non-veg/jain, per-function headcount), filters (function, attending, meal, group), table with expandable rows, message list, delete RSVP, **CSV and XLSX-compatible CSV (UTF-8 BOM)** export including per-function columns, print-friendly caterer sheet (`@media print`). Realtime-ish: refetch every 30s while the tab is visible.

### D5 — Slug, share, QR (P1)
Slug picker with live availability (`GET /api/weddings/slug-check?slug=` debounced 400ms; reserved words list incl. `admin, api, dashboard, demo, login, templates, w, r, about, contact, privacy, terms, refunds, media`; suggestions `vihaan-ananya`, `vihaan-weds-ananya`, `vihaan-ananya-2027`), slug change keeps the old slug as a 301 alias (Foundation provides `isSlugAvailable`, `changeSlug`, `previousSlugs` and the redirect in `/w/[slug]` — call them from the API; add `GET /api/weddings/slug-check`). Share panel: copy link, Web Share, WhatsApp, QR (PNG/SVG download via `qrcode`, with the Kalash monogram optional), "Preview as guest" (opens `?to=Guest`).

### D6 — Analytics view (P1)
`/dashboard/[id]/insights`: from `analyticsSummary`: views, unique visitors, guests opened, RSVP funnel (views → opens → RSVPs), by-day sparkline (hand-written SVG, no chart lib), device split, music-on rate, top actions (calendar/map/share). Empty-state copy when no data. Privacy note ("No cookies, no IPs").

### D7 — Account & data (P1)
`/dashboard/account`: profile, sign-out, **export my data (JSON)**, **delete my account & invites** (typed confirmation, soft-delete wedding + hard-delete guests/RSVPs after 7 days — implement via store functions that exist; if a needed store method is missing write a change request, don't edit store files), consent copy aligned with the privacy page (DPDP-friendly).

### D8 — Dashboard home polish
`/dashboard` and `/dashboard/[id]`: invite card with status chip (draft / awaiting payment / live), big "Share" button, completion %, quick stats (views, RSVPs, guests opened), clear next-step banner. Keep payment actions exactly as they are.

## Acceptance
1. Unit tests: CSV import (bad phone, dupes, Devanagari names, 500 rows), E.164 normalisation, wa.me message builder (encoding, HI/EN), slug validation + reserved words, CSV export BOM/columns, analytics-report maths.
2. Playwright (`tests/visual/dashboard-*.spec.ts`, mobile 390x844 + desktop 1440x900, local store + demo login): create invite → live preview → import 5 guests via paste → copy personalised link → open `/w/<slug>?g=<token>` and see `openedAt` update → submit RSVP as that guest → guest row shows RSVP'd → CSV export contains it → insights shows ≥ 1 view/open.
3. No horizontal scroll at 390px on any dashboard page; targets ≥ 44px; keyboard + focus rings; reduced motion respected.
4. API routes validate with zod, require session + owner/admin check (reuse existing helpers), rate-limit guests import, never log phone numbers.
5. Screenshots of every new page at both viewports in `qa-out/dashboard/`; `docs/track-reports/dashboard.md` summarises, plus any change requests.
6. typecheck/lint/test/build green; payment routes untouched (`git diff --stat` shows no `pay/` or `payments` files).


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


## DESIGN LANGUAGE — "Royal Temple v2" (single source of truth; matches the Figma file)

Figma (reference only, optional): https://www.figma.com/design/aJUqvlJgOtSpaabaoHNabM — mobile frames M00–M05 are finished; screenshots of them are in `docs/design/royal-temple-v2/` and are the **pixel reference**. If your Cursor has the Figma MCP connected you may read the file too; do not depend on it and do not edit it. The Figma plan is out of MCP calls.

### Colour tokens (CSS variables, prefix `--kt-`, defined in `src/styles/kalash-tokens.css`)
```css
:root{
  /* brand */
  --kt-maroon-deep:#4A0E1E; --kt-maroon:#7A1F2B; --kt-crimson:#A32638;
  --kt-gold:#B8801A; --kt-gold-light:#F2C45A; --kt-marigold:#F29A1F; --kt-saffron:#E8731C;
  --kt-rose:#D9788A; --kt-teal:#0F6E7A; --kt-indigo:#140F3F; --kt-plum:#2A1A4E;
  /* surfaces */
  --kt-cream:#FFF6E5; --kt-parchment:#F6EEDB; --kt-peach:#F9DCC6; --kt-blush:#FBE3DC; --kt-dawn:#E9D5EA;
  /* text */
  --kt-ink:#2B1418; --kt-muted:#6B4A45; --kt-on-dark:#FFF2D6;
  --kt-gold-text:#8A5F0E; /* AA-safe gold for SMALL text on cream/parchment (5.25:1). --kt-gold is only for ornaments and text ≥ 24px or bold ≥ 19px */
  /* event accents (gradient pairs) */
  --kt-acc-haldi:linear-gradient(160deg,#FFD25E,#F29A1F);
  --kt-acc-mehendi:linear-gradient(160deg,#7FAE4F,#3F7A2E);
  --kt-acc-sangeet:linear-gradient(160deg,#D9788A,#A32638);
  --kt-acc-pheras:linear-gradient(160deg,#A32638,#7A1F2B);
  --kt-acc-reception:linear-gradient(160deg,#5B3F94,#2A1A4E);
  /* space (4-pt) */
  --kt-s1:4px; --kt-s2:8px; --kt-s3:12px; --kt-s4:16px; --kt-s5:24px; --kt-s6:32px; --kt-s7:48px; --kt-s8:64px;
  /* radius */
  --kt-r-sm:12px; --kt-r-md:20px; --kt-r-lg:28px; --kt-r-pill:999px; --kt-r-arch:195px; /* arch = border-radius: 195px 195px 0 0 on a 390-wide panel; use 50% of width in px for other widths */
  /* elevation */
  --kt-shadow-card:0 10px 30px rgba(74,14,30,.12),0 2px 6px rgba(74,14,30,.08);
  --kt-shadow-lift:0 18px 44px rgba(74,14,30,.20),0 4px 10px rgba(74,14,30,.10);
  --kt-hairline:1px solid rgba(184,128,26,.35);
  /* motion */
  --kt-ease-out:cubic-bezier(.22,1,.36,1); --kt-ease-inout:cubic-bezier(.65,0,.35,1); --kt-ease-back:cubic-bezier(.34,1.56,.64,1);
  --kt-dur-fast:.2s; --kt-dur-base:.45s; --kt-dur-slow:.9s; --kt-dur-float:5.2s;
  /* chrome offsets (components set these; never hard-code header heights) */
  --kt-chrome-top:0px; --kt-chrome-bottom:calc(16px + env(safe-area-inset-bottom));
}
```
Verified contrast (WCAG): ink on cream 16.1, muted on cream 7.3, maroon on cream 9.5, gold-text on cream 5.25, on-dark on maroon-deep 13.8, gold-light on maroon-deep 9.3, gold-light on indigo 11.0, **gold (#B8801A) on cream only 3.2 — large/ornament use only; saffron on cream 2.8 — never for text**. Text on gradient art must sit on a scrim (`linear-gradient` ≥ 55% opaque cream or maroon-deep) or use a text-shadow `0 1px 12px rgba(255,246,229,.8)` and be re-checked at 4.5:1 against the *sampled* background.

### Typography
Fonts (already in `layout.tsx` via `next/font`; foundation adds plain **Cinzel** as `--font-cinzel-label` because `--font-cinzel` is Cinzel *Decorative*): **Cormorant Garamond** (`--font-cormorant`, display, 500/600 + italic 400), **Cinzel** (small-caps labels, 500/600), **Jost** (`--font-jost`, body UI, 400/500/600), **Tiro Devanagari Hindi** (`--font-tiro`, Hindi + shlokas). Load only these four for royal-temple; other families only for the templates that use them (`preload:false`).
| Role | Family / weight | Mobile | Desktop 1440 | Colour |
|---|---|---|---|---|
| Hero names | Cormorant 600, tracking -0.01em, lh .95 | 60px | clamp(96px, 9vw, 140px) | maroon-deep |
| "weds" / italic accents | Cormorant 400 italic | 20px | 32px | gold-text |
| Section H2 | Cormorant 600, lh 1.05 | 38px (countdown 40px) | 64px | maroon-deep (on dark: on-dark) |
| Card title | Cormorant 600 | 34px | 40px | maroon-deep |
| Eyebrow / labels | Cinzel 500, uppercase, tracking .28em | 10–11px | 12px | gold-text (on dark: gold-light) |
| Hindi line | Tiro 400, lh 1.5 | 15–22px | 18–28px | crimson (on dark: gold-light) |
| Body | Jost 400, lh 1.55 | 15px | 17px | muted (strong: ink) |
| Buttons | Jost 600 | 14–15px | 15–16px | see components |
| Countdown numerals | Cormorant 600, old-style figures (`font-variant-numeric: oldstyle-nums`) | 40px | 72px | gold-light |
Max line length 34ch on mobile paragraphs, 60ch desktop. Never set body below 14px. Hindi never below 15px.

### Components (shared look)
- **Card:** cream `#FFF8EA`, radius 28, `--kt-shadow-card`, 1px hairline gold at 45% opacity, padding 20–24.
- **Primary pill:** height 44–52, radius 999, gradient `linear-gradient(180deg,#7A1F2B,#4A0E1E)`, text on-dark or gold-light, 1.5px gold-light border at 60% for hero-level CTAs.
- **Secondary pill:** transparent, 1.5px maroon border, maroon text.
- **Gold pill (countdown CTA):** `linear-gradient(180deg,#F2C45A,#E0A62E)`, text maroon-deep.
- **Arch:** a panel of width W uses `border-radius: calc(W/2) calc(W/2) R R` (full semicircle top, R = 0 or 20–28 bottom); frames add a 2px gold border + 6–8px cream mat. Implement as a CSS class with `--arch-w` or use `border-radius: 999px 999px R R` on a fixed-width box (999px clamps to a semicircle).
- **Scallop edge** (section boundary, no art needed): CSS radial-gradient row of semicircles radius 22px in the *previous* section's colour on top of the next section.
- **Ornament dividers:** thin gold hairline + 6px diamond (❖) or three-petal lotus; SVG, `currentColor`.
- **Focus ring:** `outline: 3px solid rgba(242,196,90,.9); outline-offset: 2px` on every interactive element.

### Motion language (GSAP 3.15 + ScrollTrigger; Lenis smooth scroll already present — keep `lenis` + `ScrollTrigger.update` wiring; do not add a second scroll library)
- Philosophy: slow, floaty, never bouncy UI. Rising things (lanterns, petals, diyas) drift; content *settles*.
- **Reveal (default):** `from {y:40, autoAlpha:0}` → `to {y:0, autoAlpha:1, duration:.9, ease:'power3.out'}`, `ScrollTrigger {start:'top 86%', once:true}`; stagger siblings `.12`. Mobile y=28, duration .7.
- **Float-settle (hero sprites):** `from {y:'+=120', rotate:±12, autoAlpha:0}` → `to {y:0, rotate:±4, autoAlpha:1, duration:5.2, ease:'elastic.out(1,.9)'}` (≈ spring duration 5.2s, bounce .2). Idle drift: `y:'+=10', rotate:'+=1.5', yoyo, repeat:-1, duration:4–6, ease:'sine.inOut'`, random phase.
- **Lantern/petal ambient layer:** ≤ 10 sprites on mobile (≤ 18 desktop), each `transform` only (no filter animation), rise `y: 110vh → -20vh` in 16–26 s linear-ish (`ease:'none'`) with sine x-drift ±24px, `will-change: transform`, pause when tab hidden or when scene is offscreen (ScrollTrigger `onToggle`), none when reduced-motion.
- **Pinned scene scrub:** `scrub: 0.6` (mobile 0.4), `pin: true`, `pinSpacing: true`, `anticipatePin: 1`, `invalidateOnRefresh: true`, `fastScrollEnd: true`; scene length `end: '+=140%'` mobile / `'+=180%'` desktop. **An outgoing scene never fades out; the incoming scene fades/wipes in over it.**
- **Arch/card entrance:** `scaleY .96→1, y 40→0, autoAlpha 0→1, .8s power3.out`; frame border draws via `clip-path: inset(100% 0 0 0) → inset(0)` .9s.
- **Counters/digits:** roll `yPercent 100 → 0` .35s `power2.out` on each tick; tiles stagger `scale .9→1` .6s `back.out(1.4)` .08 stagger.
- **Buttons:** hover (pointer: fine) lift `y -2`, shadow-lift, .2s; press `scale .98`. No bounce on touch.
- Durations: micro .2s, UI .45s, section .9s, hero float 5.2s. Never exceed 1.2s for anything the user waits on.
- Reduced motion: `gsap.matchMedia()` + `prefers-reduced-motion: reduce` → no pin, no parallax, no ambient layer; reveals become instant `autoAlpha` fades ≤ .2s; intro auto-skips to the CTA state.
- Cleanup: every effect inside `gsap.context()`; `ctx.revert()` on unmount; `ScrollTrigger.refresh()` after fonts + images load.

### Mobile-first rules
Sections are `min-height: 100svh` "pages" with one focal idea (exceptions: events, story, gallery). Single column, 16px side padding (24 inside cards). Fixed chrome is ONLY: glass top header (hero only, then collapses to monogram+RSVP when scrolled past hero), bottom pill + 46px round music button (right). Nothing else is fixed; nothing overlaps scene titles — scene titles sit at `top: max(96px, 14svh)`. Use `svh/dvh`, never `vh`, for full-height. Images: AVIF with WebP fallback via `next/image`, `sizes` set, `loading="lazy"` below the first two scenes, `priority` only for the first hero image. Mobile art variants (`-m-`) for every full-bleed scene.

### Performance budgets (hard acceptance)
First load ≤ **1.2 MB** transferred on 390x844 cold cache (HTML+CSS+JS+fonts+images before any scroll), full journey ≤ **2.5 MB**, requests ≤ 60 first load, LCP ≤ 2.5 s (Slow 4G emulation), CLS ≤ 0.05, no long task > 200 ms during scroll. JS: dynamic-import GSAP/ScrollTrigger/Lenis/tsparticles only on the invite route, never on marketing pages. Audio is never fetched before the user consents (preload="none").
### 04 page targets (match these)
| Route | Match |
|---|---|
| `/login` | `docs/design/pages/login/` — split art/form, Google first, magic link |
| `/dashboard/new` | `docs/design/pages/onboarding/` — stepper, live preview, bottom bar on mobile |
| `/dashboard` | `docs/design/pages/dashboard/` (paid) and `dashboard-unpaid/` (no paid wedding) |
| `/dashboard/[id]` | `docs/design/pages/editor/` — rail + form panel + live preview; mobile Preview pill |
| `/dashboard/[id]/rsvps` + guest list | `docs/design/pages/guests/` |
| `/dashboard/referrals` | `docs/design/pages/referrals/` |
| pay step (UI shell only) | `docs/design/pages/checkout/` — do not touch payment logic/APIs |
| `/dashboard/[id]/wall`, insights | no mockup — same shell and language |
This **replaces** the "keep the dark Kalash console" line: the dashboard becomes the light parchment console with a maroon sidebar (desktop) and bottom tab bar (mobile).

### 04 referral gating (owner: this track)
Rule: referral UI and links are visible **only** to a logged-in user with ≥1 paid, non-refunded wedding.
1. New `src/lib/referral-access.ts` (+ test): `export async function canUseReferrals(userId: string): Promise<boolean>` = `(await listWeddingsForUser(userId)).some(w => w.paymentStatus === "paid" && !w.refunded)`; no store/schema change.
2. `src/app/dashboard/referrals/page.tsx`: no session → `/login`; not eligible → `redirect("/dashboard")`.
3. `src/app/dashboard/page.tsx`: render the "Refer & earn" nav item and the indigo referral card only when eligible (today the "Referrals" btn-ghost at ~L27 shows for everyone).
4. `/api/referral/**` (add to your ownership, incl. `payout`): 401 without session, **403 `{error:"referrals_locked"}`** when not eligible — server-side, never trust the client.
5. `WeddingEditor.tsx` pay step "Referral code" input (~L460): remove the visible free-text field; keep silent attribution from the cookie (`readReferralCookie` in `dashboard/[id]/page.tsx`). If a cookie code exists show a read-only "Referral applied ✓" line; otherwise show nothing.
6. Keep `src/proxy.ts` `?ref=` cookie capture, `/r/[code]` redirect and `recordReferralClick` silent and untouched. Admin ReferralAdmin unchanged.
7. Tests: unit for `canUseReferrals`; route test for 403; Playwright: unpaid user sees no "Refer" anywhere, paid user does.

---
## ROUND 2 ADDENDUM (overrides anything above where it conflicts)
- **Design direction:** `docs/design/pages/README.md` + `docs/design/pages/<page>/<page>-{mobile,desktop}.jpg` (HTML in `docs/design/pages/_html/`). Match layout, hierarchy, tokens, type and component style for every page you own; pages without a mockup are designed in code to the same visual language (README §Visual language). Real copy/data, never reword legal text.
- **Tool-agnostic:** this prompt runs in Cursor *or* Google Antigravity (see `docs/cursor-prompts/00-MASTER_PROMPT.md` → Who runs what). "Cursor agent" means "your IDE agent". Ignore the Figma link (out of quota).
- **Review gate (mandatory last step):** write `docs/reviews/<track>-REPORT.md` using `docs/reviews/README.md`, with screenshots of each built page at 390x844 and 1440x900 in `docs/reviews/shots/<track>/`, and typecheck/lint/test/build results. Then stop — do not merge, do not push.

