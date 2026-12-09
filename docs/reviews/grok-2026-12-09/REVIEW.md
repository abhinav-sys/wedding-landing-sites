# Kalash — review of the Night Run (live site, 9 Dec 2026, IST)

Tested: https://kalash.kalash-weddings.workers.dev (worker version 34f04edf, commit 4d6114f). Review only: no code, commit, push or deploy touched.
Method: Playwright on the box at 390×844 (DPR 2, mobile) and 1440×900, frame-by-frame scroll with Lenis ON, real user path (loader → "Tap to receive the blessing" → scroll). Lighthouse 12 mobile on live. Fast-3G + 4× CPU run for first screen.
Evidence: `shots/` (all frames), `shots/demo-en/` (39 mobile + 27 desktop invite frames, `summary.json`), `shots/demo-hi/`, `lh/*.json`, `pages-report.json`, `CONTACT.jpg` (worst issues). Scripts in `tools/`.

## Verdict

| | Score | Why |
|---|---|---|
| **Desktop** | **6.5 / 10** | Landing and product pages are clean and consistent. The invite on 1440 is not client-ready: event-card buttons are crushed to 4-line pills, text is tiny inside very large scenes, the "Use this invite" bar is stretched edge to edge, and there are orphans and a ghost caption. |
| **Mobile** | **7 / 10** | Real improvement: the invite is clear, countdown/gallery/RSVP/music work, no overflow at 360/390. Still: footer covers the Share button, an "IST" orphan, venue block mixed alignment, clipped venue tab, tiny tap targets in the invite header, dotted seams and flat bands, and the loader holds the CTA for ~10 s on a slow phone. |
| Text alignment (was 1/10) | **product pages 7.5, invite 6** | Big jump. Not "world class" yet. |

Honest summary: Antigravity did more than its report says (fonts, gallery, RSVP, WhatsApp, music toggle, copy, 404, focus rings are all fixed on live) and the report's claim "Items 2–5 Done" is still too generous. Its `qa:visual` says 0 P0/P1 while the defects below are plainly visible, so the gate is blind to layout/text problems.

## Night-prompt checklist (section → status → evidence)

| # | Item | Status | Evidence |
|---|---|---|---|
| 1a | Google login: /login → Google | **DONE (start of flow)** | `/api/auth/google` 307 → Supabase 302 → `accounts.google.com/v3/signin/identifier`, no error. 3 `sb-…-code-verifier` cookies set, Secure, SameSite=Lax. `shots/login_google_chooser_m.jpg` |
| 1b | Google login: callback → /dashboard, logout, 2nd login | **NOT VERIFIED** | Needs a real Google account. Owner must do it once (checklist below). |
| 1c | Honest error codes | **DONE** | `/api/auth/supabase/callback` (no code) → 307 `/login?error=google_failed` "Google sign-in failed, please try again."; `?code=bogus` → `exchange_failed` "session expired or could not be verified"; `error=access_denied` → `google_failed`. Red inline box, no "magic link" wording. `shots/login_cb_*.jpg` |
| 1d | Google screen branding | **PARTIAL / new** | Google says "to continue to wryzevdruwwifmfeooma.supabase.co" (raw project id). Owner-side fix (OAuth consent screen), see P1-9. |
| 1e | "Continue with demo account" on live /login | **NEW RISK** | Visible to every visitor on production. Not clicked (could write to the prod DB). Hide unless dev. |
| 2 | Sitewide text alignment | **PARTIAL** | Product pages: no orphans except one URL line, 0 overflow, consistent container, no centred paragraph > 52ch. Invite: see defects D1–D8. `CONTACT.jpg` |
| 3-a | First screen SSR / LCP | **PARTIAL** | Loader is now in the SSR HTML (visible at 300 ms). Lighthouse mobile demo: perf **71** (was 57–58), LCP **4.5 s** (was 7.9 s), TBT 400 ms, server response 670 ms. Target < 2.5 s NOT met. Fast-3G/4×CPU: "Tap to receive" appears only at **10.4 s** (`shots/sheet_throttle.jpg`). Landing LCP 4.1 s, perf 78, TBT 340 ms. |
| 3-b | ResponsiveArt silent fail / 404s | **DONE (observed)** | 0 × 4xx on all 9 pages + invite, both viewports. Fallback code itself not read. |
| 3-c | Fonts identical QA vs deploy | **NOT DONE** | Their own report: OpenNext builds with `--webpack`, QA ran Turbopack. Rule "same build" broken. Live fonts are correct (Cormorant, Pinyon "weds", Cinzel, Jost, Tiro Devanagari; 5 families, was 11). |
| 3-d | Script/foil styles restored | **DONE** | "weds"/"and" render in Pinyon Script. |
| 3-e | Dashboard tokens/contrast | **NOT VERIFIED** | Auth only. Their local screenshots exist; I could not read them (laptop folder is outside the read sandbox). Re-check by logging in. |
| 3-f | Demo RSVP | **DONE** | Submit → "Thank you, Review Tester 🙏 See you at the celebrations. Edit my reply" (`shots/rsvp_after_m.jpg`). |
| 3-g | WhatsApp links | **DONE** | Reply → `wa.me/919876543210?text=…`; share → `wa.me/?text=…`. |
| 3-h | Music | **PARTIAL** | Plays after tap, button toggles Pause/Play. But `shehnai-loop.wav` is **3 s, 8 kHz mono, 48 KB** (synthetic, telephone quality) and `max-age=0` cache. Not real shehnai music. |
| 3-i | Motif PNG grey squares | **DONE** | No grey boxes visible in Story/Countdown/Footer frames. |
| 3-j | Gallery distinct images | **DONE** | 4 different images; desktop 4-up row. |
| 3-k | Hindi complete | **PARTIAL** | Toggle gives 87% Devanagari lines by my count (they say 98%); remaining English = names, card venue line "Amer Heritage Haveli · Jaipur, Rajasthan · 7:30 PM onwards", "7:30 PM onwards". `?lang=hi` is ignored (page stays English). `<html lang="en">` stays "en". `shots/demo-hi/` |
| 3-l | Fake copy | **DONE** | No "kalash.site", no "netbanking", no "Secure checkout". Testimonial is labelled "Sample preview quote". |
| 4-a | No horizontal overflow | **DONE** | 0 px at 360 and 390 on 8 pages + invite. |
| 4-b | Tap targets ≥ 44 px | **NOT DONE** | Header "Sign in" 78×36, "Create invite" 120×36; invite chrome: EN 31×24, हि 24×24, RSVP 64×28, "← All templates" 108×28. |
| 4-c | Reduced motion | **PARTIAL** | With `prefers-reduced-motion`, loader still shown, Lenis class still on. 0 CSS animations running. |
| 4-d | Sticky bars don't cover content | **PARTIAL** | Mobile bottom bar covers the last lines of policy pages and duplicates the header CTA. Invite footer covers Share button. |
| 5-a | Visible focus ring | **DONE** | 2 px maroon outline on all tabbed controls. |
| 5-b | Titles / descriptions / OG / favicon / 404 | **DONE** | Every page has unique title, description, og:image; favicon.ico 200; styled 404 (has duplicate CTA). |
| 5-c | Empty/loading/error states, hover | **NOT VERIFIED** | Auth only. |
| 6 | `qa:visual` catches real problems | **NOT DONE** | Reports 0 P1 although D1–D8 exist; its own LCP went 4.2 s → 11.9 s and nothing failed. |
| 7 | Deploy + live smoke | **DONE** | Live serves the new build; all routes 200. |

## Remaining defects (ranked)

### P0 (a client sees it in the first minute)
- **D1 Event cards on desktop: buttons crushed.** On 1440, "See the route ↗" becomes a ~50 px pill with the text on 4 lines next to "Add to calendar" (Day 1–5 cards, `d-018`, `d-019`). Root cause: two buttons in one flex row inside ~230 px cards, no `whitespace-nowrap`, no stack/grid. Fix: stack full-width (or 2-row grid), `min-height:44px`, `white-space:nowrap`.
- **D2 Mobile: the invite footer covers the "Share this invite" button.** The dark footer gradient starts on top of the venue section, cutting the button in half (`shots/footer_end_m.jpg`). Root cause: footer negative margin / overlay z-index vs venue padding-bottom. Fix: give the venue section bottom padding ≥ gradient height, put the Share button above it.
- **D3 Google login not proven end to end** and the login page shows a production "Continue with demo account" button. Owner must test once; hide the demo button outside dev.

### P1
- **D4 Desktop invite scale and layout.** 9–10 px eyebrow labels, 11–13 px card text on a 1440 canvas, invitation card with ~80 px empty space at the bottom, full-width stretched "Use this invite" bar with text at far left and price at far right (`d-005`). Fix: min 12–13 px labels, scale invite text with clamp(), compact centred pill (max-width ~560 px) on ≥1024 px.
- **D5 Orphans.** Countdown heading "…the Saat / Phere" (desktop), "IST" alone on a line (mobile and desktop), "Smt. Meera & Shri Rajesh / Sharma". Root cause: no `text-wrap: balance/pretty`; timezone not glued. Fix: balance on headings, `pretty` on paragraphs, `IST` in a nowrap span with the time.
- **D6 Venue block: mixed alignment + clipped tabs (mobile).** Heading and tabs are centred; venue name, address, buttons are left. Venue tab row is scrollable (632 px content in 358 px) with no fade or arrow, the third tab ("Garden Pavilion") is hidden. Fix: one alignment per section (centre on mobile), add edge fade + scroll snap or wrap tabs.
- **D7 Slow-phone first screen.** Loader gates the CTA until ~1.5 MB of art is ready: 10.4 s on Fast 3G/4× CPU (worse than the old 6 s to names). Lighthouse LCP 4.5 s, unused JS 220 KB, `/demo/royal-temple` TTFB 670 ms, audio and `/templates/**` assets `cache-control: max-age=0`. Fix: show the CTA after the hero layers (≈ 3 s max), preload the rest in the background; long-lived immutable cache for `/templates/**`, `/_next/static/**`; look at SSR time of the demo route.
- **D8 Music is a placeholder.** 3-second 8 kHz WAV loop. Replace with a real royalty-free instrumental/shehnai loop 30–60 s, AAC/MP3 ≤ 400 KB, fade in/out, license recorded in docs.
- **D9 Tap targets** (see 4-b) and mobile header + sticky bar + page CTA triple up "Create invite".
- **D10 Seams and ghost layers.** Orange-dot strips between scenes (`m-003`, `m-016`, `m-019`), hard cut lotus-pond → cream band, "Two families, one journey" caption faint under the header on mobile and floating faint at far left on desktop, see-through rectangular plates over the trees at the start of the approach (`d-003`).
- **D11 QA gate is blind and not same-build.** See rows 3-c and 6. Needs DOM checks listed in the next prompt.
- **D12 Hindi gaps** (see 3-k): `?lang=hi`, `<html lang>`, English card line.
- **D13 Google consent screen shows `wryzevdruwwifmfeooma.supabase.co`.** Owner task in Google Cloud Console (OAuth consent screen: app name "Kalash", logo, support email, authorized domain, publish). Not an Antigravity task.

### P2
- Lighthouse a11y 89 on the invite: `aria-label` on plain `<span>` colour swatches (aria-prohibited-attr), progress bar without name, 9 px labels fail contrast.
- 8 of 31 invite images have empty/no alt (decorative ones should be `alt=""` + `aria-hidden`).
- Policy pages (privacy/terms/refunds): large gap under the title, run-in bold lead-ins, sticky bottom bar covers the last paragraph on mobile.
- 404 shows "Back to home" twice (body + sticky bar). Landing hero sample link `/w/vihaan-ananya?to=Sharma` returns 404.
- Landing: "Create invite" appears in header, hero and sticky bar on mobile.

## Owner checklist (2 minutes, only a human can do it)
1. Open the live /login on a phone → Continue with Google → pick account → you should land on /dashboard.
2. Log out, log in again.
3. Tell Antigravity the result (and note whether Google's screen looks professional).

## Lighthouse (mobile, live)
| Page | Perf | A11y | LCP | TBT | CLS |
|---|---|---|---|---|---|
| / | 78 | 100 | 4.1 s | 340 ms | 0 |
| /demo/royal-temple | 71 | 89 | 4.5 s | 400 ms | 0.001 |
| /templates | 94 | 100 | 3.0 s | 130 ms | 0 |
| /about | 88 | 100 | 3.7 s | 130 ms | 0.001 |
| /login | 93 | 100 | 2.7 s | 220 ms | 0 |
Before (audit 8 Dec): `/` 76–80 / LCP 4.0 s; `/demo` 57–58 / LCP 6.3–7.6 s.
