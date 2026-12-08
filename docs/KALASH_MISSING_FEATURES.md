# Kalash — everything missing vs. the references and a best-in-class wedding-invite product

Audited 2026-12-08 (IST) against repo `wedding-landing-sites`, branch `cursor/production-saas-6248` @ `ebda156`, by reading source and running `/demo/royal-temple` locally. References: https://missingpieceinvites.com (14 demos, see `kalash-refs/TEARDOWN.md`).

Legend — **Status:** ✅ exists · 🟡 partial · ❌ missing. **Pri:** P0 = blocks "premium" / launch quality, P1 = expected by paying customers in the first month, P2 = later / differentiators. **Track** = which Cursor prompt in `docs/cursor-prompts/` owns it (F foundation, 01 visual, 02 invite features, 03 templates, 04 editor/dashboard, 05 marketing/SEO/admin, 99 integration).

Out of scope for now (Saurabh will do these later): payment gateway switch (Cashfree), domain purchase (kalash.online), Cashfree KYC.

## A. The invite site

| # | Capability | Ref (MPI) | Kalash status & evidence | Pri | Track |
|---|---|---|---|---|---|
| A1 | No dark/blank gaps between scenes | clean | ❌ every scene fades to bg before next (QA2 #1) | P0 | 01 |
| A2 | Art-directed sections after the cinematic scenes (colour blocks, textures, ornaments) | ✅ | ❌ generic cream cards (`WeddingSite.tsx` sections) | P0 | 01 |
| A3 | Events/itinerary: one illustrated card per function, date/time/venue, dress code, "See the route" | ✅ (no dress code) | 🟡 `EventFlipCard.tsx` flip cards for royal-temple only, text-only, other templates use `Timeline.tsx` | P0 | 01 (skin) + 02 (data) |
| A4 | Venue directions: per-event map link, one-tap "Open in Maps", embedded/static map, "Get directions" deep links (Google/Apple/Waze), venue address copy button, parking/stay notes | link-out only | 🟡 `mapEmbedUrl` iframe + `mapLink`; no per-event static map, no copy address, no Waze/Apple | P1 | 02 |
| A5 | Countdown | ✅ text | 🟡 `Countdown.tsx` works, SSR-safe; plain styling; no "event happening now / thank you" states | P1 | 02 + 01 skin |
| A6 | RSVP with guest count, meal, per-function attendance | WhatsApp only | ✅ `RsvpForm.tsx` + `/api/rsvp` + `rsvp.ts` (veg/non-veg/jain, 1–50 guests, per-function) | — | — |
| A7 | RSVP polish: pre-fill name from personal link, edit/cancel via token, deadline/closed state, confetti confirmation, "RSVP via WhatsApp" fallback, duplicate-submit guard, spam protection (honeypot/rate limit exists: `rate-limit.ts`) | WhatsApp | 🟡 form + WhatsApp present; no deadline, no edit, no confirmation screen design | P1 | 02 |
| A8 | RSVP notification to the couple (email/WhatsApp) | — | ❌ `email.ts` only sends magic-link and receipt | P1 | 02 (+04 settings) |
| A9 | Guest-name personalisation via URL (`/w/slug?to=Name` or `/w/slug/g/<token>`) with "Dear Name" greeting + pre-filled RSVP | — | ❌ no `searchParams` usage on invite routes | P0 | F (contract) + 02 |
| A10 | Music with consent | autoplay blocked, button | 🟡 `MusicToggle.tsx` plays uploaded MP3 or a sine drone; no "enter with sound" consent, position overlaps demo header, starts only on tap; royal-temple has shehnai/bell assets used by intro | P0 | 02 + 01 (placement) |
| A11 | Gallery (lightbox, captions, lazy) | ❌ in MPI | 🟡 `PhotoCarousel.tsx`, `GuestPhotoWall.tsx` w/ lightbox; no masonry, no per-album (pre-wedding / engagement) | P1 | 02 |
| A12 | Story / "How we met" timeline | ✅ meet-the-couple | 🟡 `loveStory` is one text blob; no milestone timeline (year, title, photo) | P1 | F (schema) + 02 |
| A13 | Family sections: grandparents' blessings, parents, siblings, "Daughter of / Son of", family tree cards | ✅ blessings + parents | 🟡 only `brideParents`/`groomParents` strings | P0 | F (schema) + 02 |
| A14 | Dress code / theme per event with colour swatches | ❌ | 🟡 `dressCode` string per event shown on flip card only | P1 | 02 |
| A15 | Add-to-calendar (Google/Apple/Outlook/.ics) | ❌ | 🟡 `AddToCalendar.tsx` has Google, Outlook and Apple/.ics links per event plus `/api/calendar/[slug]`; royal-temple shows only "Add all"; no reminders/alarms in the .ics, not surfaced near the countdown | P1 | 02 |
| A16 | WhatsApp share (guest → friends) + "Share invite" Web Share API + copy link | ❌ | ❌ `navigator.share` 0 uses; WhatsApp used only for RSVP/contact | P0 | 02 |
| A17 | Live-stream link (YouTube/Zoom) with "live now" state | ❌ | ❌ none | P1 | F (schema) + 02 |
| A18 | Gift / shagun via UPI (QR, copy UPI id, deep link) | ❌ | ✅ `ShagunSection.tsx`, `/api/shagun-qr`, blessings wall | — | polish in 02 |
| A19 | Multi-language Hindi/English (+ more) with toggle; localized dates; Devanagari type | partial (one blessing line) | 🟡 `data.language` exists in schema but unused in UI (0 reads); copy hard-coded in English; Tiro Devanagari font only for royal-temple | P0 | F (i18n scaffold) + 02 |
| A20 | Open Graph / WhatsApp link preview card per couple (names, date, art) | static PNG | 🟡 root `opengraph-image.tsx` only; per-wedding uses `heroPhotoUrl` or nothing | P0 | 05 |
| A21 | Loader / intro animation (skippable, resumes, respects reduced-motion) | hero lanterns | 🟡 `DarshanIntro` (royal) + `EnvelopeIntro` (others); tap-to-receive + Skip; QA2 hydration risk | P1 | 01 |
| A22 | Accessibility (WCAG AA): contrast, focus rings, skip link, `lang`, alt text, labelled controls, reduced motion everywhere, dialog semantics, keyboard-operable flip cards | — | 🟡 `useReducedMotion` in 4 files; `aria-live` on countdown; `<html lang="en">` fixed; pale text fails AA (QA2 #3) | P0 | 01 + 02 |
| A23 | SEO for invite pages (title, description, canonical, `noindex` option, JSON-LD `Event`, sitemap) | meta only | 🟡 `generateMetadata` on `/w/[slug]`, sitemap includes weddings; no JSON-LD, no noindex toggle (privacy), `lang` fixed | P1 | 05 |
| A24 | Privacy: invite is unlisted/`noindex` by default, optional passcode/"guest list only" link, phone numbers hidden | — | ❌ no passcode; sitemap exposes slugs | P1 | 05 + 04 |
| A25 | Things to know tiles (weather, stay/hotels, parking, transport, hashtag, FAQ) | ✅ | 🟡 FAQ accordion only; no icon tiles, no weather, no hashtag, no hotels/travel section | P1 | F (schema) + 02 + 01 skin |
| A26 | "Follow the action": Instagram / hashtag / photo upload | ✅ | 🟡 guest photo wall exists; no hashtag/Instagram link field | P2 | 02 |
| A27 | Invite lifecycle: show "Thank you" / archive state after the wedding; auto-hide RSVP after deadline; expiry (1 year) | — | ❌ | P2 | 02 + 04 |
| A28 | Performance budget: < 1.2 MB first load mobile, < 2.5 MB journey, LCP < 2.5 s, CLS < 0.05 | 5–18 MB | ❌ 3.4 MB prod / 5.2 MB dev (QA2 #6); hydration error | P0 | 01 + 99 |
| A29 | Hydration correctness | — | ❌ error on both viewports | P0 | 01 |
| A30 | PWA-ish: add to home screen, offline-cached invite, "save the date" reminder | — | ❌ | P2 | 02 |
| A31 | Print/PDF export + QR code card for the invite link | — | ❌ (`qrcode` lib used for UPI only) | P2 | 04 |
| A32 | Save-the-date one-pager product (cheap upsell, like MPI ₹999) | ✅ | ❌ | P2 | 03 |

## B. Templates and design system

| # | Capability | Ref | Kalash status | Pri | Track |
|---|---|---|---|---|---|
| B1 | Number of art-directed templates | 14 | 🟡 1 of 8 ids (`royal-temple`); others are colour themes only (`public/templates/` has just `royal-temple`) | P0 | 03 |
| B2 | Template engine: config (palette, fonts, section order, frames, art slots, motion preset) so a new template = config + art | shared skeleton | ❌ `themes.ts` has tokens only; royal-temple logic hard-coded in `WeddingSite.tsx` (`isRoyalTemple`) and `components/cinematic/*` | P0 | F + 03 |
| B3 | Religion/culture coverage: Hindu North, Hindu South, Sikh (Anand Karaj), Muslim (Nikah), Christian, destination/beach, minimalist | ✅ | 🟡 ids exist for peacock-garden, rajasthani-palace, kerala-temple, minimal-floral, anand-karaj, lotus-pond, mughal-marble but no art | P1 | 03 |
| B4 | Design tokens (colour, type scale, spacing, motion durations/easings) as CSS variables per template | — | 🟡 `ThemeTokens` + `--rt-*` vars for royal-temple; no motion or type-scale tokens | P0 | F |
| B5 | Fonts: per-language stacks (Devanagari, Gurmukhi, Urdu/Arabic Naskh, Tamil/Telugu optional), self-hosted subsets | 4 Google families | 🟡 `next/font/google` 10 families loaded globally in `layout.tsx` (weight!) | P1 | F + 05 |
| B6 | Seam/transition art library, ornament SVG kit, texture library (paper, damask, jaali) | ✅ | 🟡 `OrnamentDivider`, `PaperGrain`, `Motifs.tsx`; no seams | P0 | 01 |
| B7 | Ambient effects (lanterns, petals, diyas, fireflies, snow) with perf caps | lanterns | 🟡 `Petals.tsx`, `CelebrateParticles` (tsparticles) | P1 | 01 |
| B8 | Tiered pricing by template complexity (₹999/1499/1999) and "premium" plan actually delivering extras | ✅ | 🟡 `plan: standard|premium` in schema; flat ₹999 | P2 | 05 |

## C. The SaaS around it

| # | Capability | Kalash status & evidence | Pri | Track |
|---|---|---|---|---|
| C1 | Template gallery with live demo | 🟡 `/templates` (static preview art `TemplatePreviewArt`) + `/demo/[templateId]`; no filters (religion, colour, price), no desktop/mobile device frame, no "preview with my names" | P0 | 05 |
| C2 | Live editor with instant preview | ✅ `WeddingEditor.tsx` (5 steps) + `LivePreview.tsx`; mobile editor ergonomics & autosave unknown | P1 polish | 04 |
| C3 | Onboarding: pick template → names/date → demo with *their* data in 60 s → publish; progress checklist; sample content fill | 🟡 `CreateWeddingForm` + editor steps; no checklist, no "preview as guest", no sample-fill | P0 | 04 |
| C4 | Dashboard: invite status, link copy/share, QR, RSVP summary, payment state | 🟡 `/dashboard`, `/dashboard/[id]`, `/rsvps`, `/wall`; no share/QR, no summary cards, no analytics | P0 | 04 |
| C5 | Guest list manager: add guests (name, phone, group), generate personalised links, send via WhatsApp click-to-chat with message template, track opened/RSVP'd, reminders | ❌ | P0 | F (schema/store) + 04 + 02 (link handling) |
| C6 | RSVP management: filters, totals (headcount, meal counts, per-function), CSV/Excel export, print list | 🟡 CSV export exists in `/api/weddings/[id]/rsvps`; no totals/filters UI check, no per-function summary | P1 | 04 |
| C7 | Custom slug with live availability check, reserved words, change-slug redirects | 🟡 slug conflict returns 409 on save; no live check/suggestions, no redirect on change, `slugifyCouple` only | P1 | 04 |
| C8 | Custom domain per invite (CNAME, SSL) | ❌ | P2 | 04 (design) |
| C9 | Analytics: invite views, unique visitors, device, opened-by-guest, RSVP funnel, music-on rate, top referrers; privacy-safe | ❌ (only referral clicks `recordReferralClick`) | P1 | F (table) + 04 (UI) + 02 (beacon) |
| C10 | Admin: users, weddings, payments, refunds, referrals | ✅ `/admin`, `AdminPanel`, `ReferralAdmin` | — | 05 polish (moderation, template stats) |
| C11 | Media pipeline: image upload with crop/focal point, auto AVIF/WebP, EXIF strip, audio library (licensed tracks) | 🟡 `browser-image-compression`, `/api/upload` (image/audio); no crop, no music library | P1 | 04 |
| C12 | Music library with licensed/royalty-free tracks the couple can choose | ❌ only user upload + 2 royal-temple loops | P1 | 04 (+ licensing) |
| C13 | Account: login (Google, magic link), profile, delete my data (DPDP), export | 🟡 magic link + Google + demo login; no data deletion/export | P1 | 04 |
| C14 | Notifications: RSVP alerts, daily digest, payment receipts, reminders to guests | 🟡 receipt only (`sendReceiptEmail`) | P1 | 02/04 |
| C15 | Referral system | ✅ full (`referral.ts`, payouts, admin) | — | — |
| C16 | Payments (Razorpay/UPI manual; Cashfree migration planned) | ✅ (Saurabh handles later) | — | — |
| C17 | Support: WhatsApp help button, FAQ, "request a custom change" | 🟡 contact page + WhatsApp link | P2 | 05 |
| C18 | Legal: privacy, terms, refunds | ✅ pages added (`e283a32`) | — | — |
| C19 | Observability: error tracking, structured logs, uptime check | ❌ | P2 | 99 |
| C20 | Tests: unit (lib) 32 tests; visual (`tests/visual/royal-temple.spec.ts`); e2e for create→publish→RSVP | 🟡 no e2e for the funnel | P1 | 99 |
| C21 | Deploy: Cloudflare Workers via OpenNext | 🟡 config committed (`ebda156`); not yet built/deployed; Node 22 needed | P1 | 99 |

## D. Top P0 (ordered) — what to do first
1. **A1 Dark gaps** between scenes (01).
2. **A2 + A3 Art-directed post-scene sections and illustrated event cards** (01).
3. **A28/A29 Hydration + 1.2 MB mobile first-load budget** (01 + 99).
4. **B2 Template engine + B1 two more art-directed templates** (F + 03). New art is needed — see `docs/cursor-prompts/ART_ASSET_LIST.md`.
5. **A9 Guest-name personalised links + C5 guest-list manager** (F/02/04): this is the feature Indian couples ask for first (WhatsApp each guest a link with their name).
6. **A16 WhatsApp/Web Share + copy link** (02).
7. **A19 Hindi/English toggle that actually works** (F + 02).
8. **A10 Music with consent + A22 accessibility pass (contrast, reduced motion, lang)** (02 + 01).
9. **A20 Per-couple OG share card** (05) — the WhatsApp preview is the first thing every guest sees.
10. **C1/C3/C4 gallery filters, onboarding, dashboard share/QR/summary** (04, 05).

## E. Summary counts
Invite items A1–A32: 2 ✅ (A6 RSVP form, A18 shagun), 17 🟡 partial, 13 ❌ missing. The product already has more *functional* depth than the reference (RSVP form, calendar, shagun, wall, editor, referrals, admin). The shortfalls are (1) presentation after the scenes, (2) one art-directed template, (3) personalisation / sharing / analytics, (4) Hindi–English i18n actually wired up, (5) performance and hydration.
