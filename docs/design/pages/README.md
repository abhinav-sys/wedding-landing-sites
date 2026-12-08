# Kalash page designs (round 2) — design direction for the builders

Each folder has `<page>-mobile.jpg` (390 wide) and `<page>-desktop.jpg` (1440 wide), full-page renders of a static HTML mockup.
The HTML source is in `_html/<page>.html` (open in a browser; shared CSS `_html/assets/kalash.css`, template posters `_html/assets/templates.js`).
Treat these as **direction, not pixel law**: match layout, hierarchy, tokens, type, spacing and component style; use real data/copy from the app. Legal/policy copy is never reworded.
Fixed bars (mobile tab bar, sticky CTA) are drawn at the page bottom in the renders; in the app they are fixed to the viewport.

| Page | Folder | Route | Owner track | Key specs |
|---|---|---|---|---|
| Landing | `landing/` | `/` | 05 | Maroon jaali hero + 2 phone live previews; how-it-works (3); showcase 5 posters; feature grid (6); single ₹999 price card; 3 testimonial placeholders; FAQ; saffron CTA band; indigo footer. **No referral content.** |
| Template gallery | `templates/` | `/templates` | 05 (page) / 03 (cards data) | Search + filter chips (region/mood), 2-col mobile / 4-col desktop poster grid of all 14 templates, swatches + font pairing, "New"/"Most loved" badges, hover "Preview live". |
| Template detail | `template-detail/` | `/templates/[id]` (new) or `/demo/[id]` wrapper | 05 | Dark arch stage with phone/desktop toggle + "Try your names", palette/type/scenes/transition spec cards, scenes strip, "You may also like", mobile sticky ₹999 CTA. |
| Login | `login/` | `/login` | 04 | Split art/form; Google first, magic link, privacy note. |
| Onboarding | `onboarding/` | `/dashboard/new` | 04 | 3-step stepper + progress bar; names (EN+HI), date, city, language, template thumbs; live phone preview (desktop), bottom action bar (mobile). |
| Dashboard (paid) | `dashboard/` | `/dashboard` | 04 | Maroon sidebar (desktop) / bottom tab bar (mobile), invite hero, 4 KPI cards, My invites, RSVPs by event bars, Share (link, WhatsApp, QR), **indigo Refer & earn card — only when user has ≥1 paid wedding.** |
| Dashboard (unpaid) | `dashboard-unpaid/` | `/dashboard` | 04 | Same shell, no Refer entry / card anywhere; setup checklist + "Publish — ₹999". |
| Editor | `editor/` | `/dashboard/[id]` | 04 | Icon rail + 520px form panel + live preview canvas (desktop); tabs Basics/Events/Family/Story/RSVP/Publish, autosave "Saved", draggable event cards; mobile: floating Preview pill + bottom Next bar. |
| Guests & RSVPs | `guests/` | `/dashboard/[id]/rsvps` (+ guests) | 04 | KPI row, event tabs, search + filters, "Remind N pending" WhatsApp, table (desktop) / cards (mobile), import CSV/paste. |
| Refer & earn | `referrals/` | `/dashboard/referrals` | 04 | Gated. Link + copy + WhatsApp/QR, tier cards ₹299 (sales 1–10, progress) / ₹499 (11+), KPIs, masked activity table, UPI withdraw. |
| Checkout (manual UPI) | `checkout/` | pay step UI | 04 (UI only; payment logic frozen) | QR + UPI ID copy, app chips, UTR input + screenshot drop, 3-step what-next, order summary. |
| Policy template | `policy/` | `/privacy` `/terms` `/refunds` | 05 | Parchment header, sticky TOC (desktop) / chips (mobile), 68ch prose, "In short" box. Copy verbatim. |
| 404 | `404/` | `not-found.tsx` | 05 | Outlined gold 404 + kalash + mandala, two CTAs. |

Not mocked (design in code to the same language): about, contact, admin, `/dashboard/[id]/wall`, insights, error.tsx, RSVP thank-you. Overview contact sheet: `overview.jpg`.

## Visual language (all non-invite pages)
Tokens: maroon #7A1F2B, maroon-deep #4A0E1E, crimson #A32638, gold #B8801A (large text/lines only), gold-text #8A5F0E (small text), gold-light #F2C45A, marigold #F29A1F, saffron #E8731C, rose #D9788A, teal #0F6E7A, indigo #140F3F, plum #2A1A4E, cream #FFF6E5 (page), parchment #F6EEDB (app bg), peach #F9DCC6, blush #FBE3DC, dawn #E9D5EA, ink #2B1418, muted #6B4A45, on-dark #FFF2D6, card #FFF9EE.
Type: Cormorant Garamond 600 headings (46/84 hero, 36/56 h2, 26/30 h3, mobile/desktop), italic accents; Cinzel 600 eyebrows 10.5–12px, .3em tracking, uppercase; Jost 400/500/600 body 15px; Tiro Devanagari Hindi for Hindi.
Shape: radius 12/20/28, pills 999, arch frames `999px 999px 24px 24px`; 1px gold hairlines rgba(184,128,26,.32); card shadow `0 10px 30px rgba(74,14,30,.10)`. Buttons 48px pill: primary maroon gradient + gold-light hairline, gold gradient for the main money CTA, ghost maroon outline. Backgrounds: subtle jaali SVG pattern, mandala watermarks at 0.18–0.25 opacity. Dashboard is the **light parchment console with maroon sidebar** (replaces the old dark console).
