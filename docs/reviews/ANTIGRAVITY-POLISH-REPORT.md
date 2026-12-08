# Antigravity Polish Report — Kalash

**Branch:** `cursor/production-saas-6248` (local only)  
**Target:** Separate the SaaS product design system from the Royal Temple wedding invite, eliminate broken/placeholder image requests, redesign all product surfaces to a premium SaaS finish, and polish the Royal Temple invite scroll experience.

---

## 1. Architecture & Design System (Phase 1)

### Before
- `src/app/layout.tsx` loaded 11 Google Fonts globally (`Cinzel`, `Cinzel_Decorative`, `Cormorant_Garamond`, `Great_Vibes`, `Pinyon_Script`, `Marcellus_SC`, `Jost`, `Lora`, `Montserrat`, `Playfair_Display`, `Tiro_Devanagari_Hindi`).
- `src/app/globals.css` imported `kalash-tokens.css` and `marketing.css`, leaking wedding-invite parchment surfaces, gold hairlines, and Cinzel small-caps into every product page.

### After
- **`src/styles/product.css`**: Dedicated SaaS token layer with warm ivory `#FBF8F3` / white `#FFFFFF` surfaces, charcoal ink `#1C1917`, deep maroon accent `#7A1F2B`, restrained gold `#C99A3B` highlights, 8-pt spacing, `10/16/24px` radius scale, single shadow scale, and `12/14/16/20/24/32/48/64px` type scale.
- **Product Typography**: Only `Inter` (UI/body) and `Fraunces` (hero & section headlines) are loaded in `src/app/layout.tsx`. All 11 invite fonts are isolated in `src/lib/invite/fonts.ts` and loaded exclusively by `src/app/w/[slug]/layout.tsx` and `src/app/demo/[templateId]/layout.tsx`.
- **Template Token Scoping**: Moved Royal Temple tokens and styles into `src/templates/royal-temple/tokens.css` and `src/templates/royal-temple/royal-temple.css`, scoped under `[data-template="royal-temple"]`.
- **Shared UI Kit (`src/components/ui/`)**: Built `Button`, `Input`, `Textarea`, `Select`, `Card`, `Badge`, `Tabs`, `Stat`, `EmptyState`, `Modal`, and `Toast`, and refreshed `SiteHeader`, `SiteFooter`, `MarketingShell`, `StickyMobileCta`, and `PolicyPageShell`.

---

## 2. Image Asset Audit & Fixes (Phase 2)

- Created `scripts/audit-images.mjs` to validate every image path, `ResponsiveArt` `srcset`, `scenes.ts` layer, and CSS `url(...)` on disk (existence, non-zero bytes, valid `sharp` metadata) and in live Chromium (`390×844` and `1440×900` scroll, zero 404s, zero `naturalWidth === 0`).
- **Root-cause fix in `ApproachScene.tsx` & `ResponsiveArt.tsx`**: `ApproachScene.tsx` previously passed hardcoded `[1080, 1600]` / `[640, 640]` widths to ornament layers (`flag`, `fg-left`, `fg-right`, `toran`, `bell`, `corner-floral`) that only exist at their exact on-disk widths (`160w`, `200w`, `240w`, `380w`, `500w`, `900w`), causing 404s. `ApproachScene.tsx` now extracts the exact `-Nw` token from each asset path, and `ResponsiveArt.tsx` avoids emitting duplicate width descriptors and adds blur-up/fallback handling.
- **Templates Showcase fix**: Visual inspection of `qa-out/polish/templates/sheet-d.jpg` revealed `s2-approach-1080.webp` was a grey placeholder asset on disk; replaced with `s2-approach-2560w.webp` in `TemplatesGallery.tsx`.
- **Result**: `AUDIT-IMAGES PASS` — **104 static assets + live browser scroll verified, 0 static failures, 0 runtime failures**.

---

## 3. Page-by-Page Redesign (Phase 3)

| Surface | Before | After |
| --- | --- | --- |
| **Landing (`/`)** | Parchment/Cinzel marketing shell, static carousel | Clean SaaS hero with interactive live phone-frame preview (`RoyalTemplePhonePreview`, on-demand `/demo/royal-temple?preview=1` iframe), `₹999` one-time pricing, 3-step "How it works", 6-card feature grid with UI previews, 5-scene Royal Temple showcase, pricing card, FAQ, and WhatsApp trust bar. |
| **Templates (`/templates`)** | Small card grid with Cinzel headers | Single editorial Royal Temple showcase with desktop browser + overlapping mobile phone mockup, feature list, invite colour palette swatches, and "Create yours" / "Preview live" CTAs. |
| **Login (`/login`)** | Split maroon/parchment layout with Cinzel | Centered card on `#FBF8F3` with compact Royal Temple preview strip, Google OAuth, email magic link, and demo sign-in. |
| **Dashboard & Editor (`/dashboard`, `/dashboard/[id]`)** | Parchment console with mixed dark-mode remnants (`text-gold-soft`, `font-cormorant`) | Modern app shell (`DashboardShell` with desktop sidebar and non-overlapping mobile bottom nav), `Stat` KPIs, `EmptyState`, and `WeddingEditor` with step progress bar, `Tabs`, sticky save status bar, desktop sticky `LivePreview`, and mobile Preview toggle. |
| **Policy / 404 / Error** | Mixed legacy `kalash-shell` / `kt-*` classes | Readable `680px` column in `PolicyPageShell`, clean product typography on `/about`, `/contact`, `/privacy`, `/refunds`, `/terms`, `not-found.tsx`, and `error.tsx`. |

---

## 4. Royal Temple Invite Polish (Phase 4)

- **Eliminated blank scene frames**: Removed `clipPath: inset(100% 0 0 0)` entry clipping in `src/components/cinematic/Scene.tsx` so `mandap` and `lotus-pond` scenes remain visible throughout scroll transitions.
- **Tightened seam & mobile rhythm**: Reduced `.rt-seam` height from `60svh` to `22svh` (`min-height: 120px`) and compacted section padding (`py-10 sm:py-16`) across `DressSection`, `FamilySection`, `GallerySection`, `ShagunSection`, and `VenueSection`.
- **Contrast & Chrome**: Added subtle ivory halo `textShadow` on sky-band titles in `ApproachScene.tsx` and `Scene.tsx`, increased bottom chrome clearance to `96px`, and hid `DemoChrome` inside `?preview=1` iframe mode.

---

## 5. Verification & Performance Metrics

### Quality Checks
- `tsc --noEmit`: **0 errors**
- `eslint src --max-warnings=0`: **0 errors, 0 warnings**
- `vitest run`: **12 test files passed (53/53 tests)**
- `next build --webpack`: **Passed (45/45 static pages generated)**
- `scripts/audit-images.mjs --base-url=http://127.0.0.1:3014`: **PASS (104 static assets, 0 runtime failures)**

### Page Weight (`scripts/qa-weight.mjs`, cold 390×844 mobile)
- **`/` (Landing)**:
  - First load: **1.14 MB** (budget: `1.20 MB`) — 30 requests (Image `0.50 MB`, Script `0.40 MB`, Font `0.21 MB`)
  - Full scroll journey: **1.45 MB** (budget: `2.50 MB`) — 47 requests
  - Hydration / Console errors: **0**
- **`/demo/royal-temple`**:
  - First load: **1.14 MB** (budget: `1.50 MB`) — 45 requests (Script `0.45 MB`, Image `0.34 MB`, Font `0.28 MB`)
  - Full scroll journey: **1.95 MB** (budget: `2.50 MB`) — 63 requests
  - Hydration / Console errors: **0**

### Visual QA (`scripts/qa-shots.mjs` -> `qa-out/polish/`)
- Captured `390×844` and `1440×900` screenshots with **0 dark-gap frames** across `/`, `/templates`, `/login`, `/about`, `/contact`, and `/demo/royal-temple`.

### Commits on `cursor/production-saas-6248`
1. `10d6a80` — `Phase 1: split product and royal-temple design systems, add shared UI kit`
2. `d2d81ca` — `Phase 2: fix royal-temple srcset tokens and add live image audit script`
3. `4dca985` — `Phase 3: redesign landing, templates, login, dashboard, editor, and policy pages`
4. Phase 4 commit (this report + Royal Temple polish + `TemplatesGallery` artwork fix)

### Remaining Notes
- `next build` requires `--webpack` in this environment because Next.js 16.5.0 Turbopack hit a manifest `ENOENT` during static prerendering on Windows.
- `public/templates/royal-temple/scenes/s2-approach-1080.webp` (and `.avif`) is a placeholder graphic on disk; `s2-approach-2560w.webp` is the illustrated scene and should be used if `1080` is ever regenerated.

---

## Round 2

### 1. Landing, About & Contact Upgrades
- **Hero & Phone Mockup (`src/components/marketing/RoyalTemplePhonePreview.tsx`, `src/app/page.tsx`)**: Upgraded desktop hero to a 2-column layout with a large ~560px primary phone mockup, a second tilted Garden Pavilion phone frame behind it, and soft maroon/gold radial glow.
- **Feature Grid UI Crops (`src/components/marketing/FeatureMockups.tsx`)**: Replaced text-only mono boxes with real UI mini-cards for WhatsApp link preview, event-wise RSVP pills, Hindi/English toggle, Shehnai audio bar, venue map directions, and guest photo wall blessings.
- **Dark Maroon Editorial Band, FAQ Accordion & GSAP Reveal**: Added a full-width dark maroon band with `s5-courtyard-2560w.webp`, quote, and CTA; replaced FAQ cards with an accessible `FaqAccordion`; added `LandingReveal` using GSAP + ScrollTrigger (respecting `prefers-reduced-motion`).
- **About & Contact (`src/app/about/page.tsx`, `src/app/contact/page.tsx`)**: Redesigned with 2-column hero illustrations (`s4-garden-pavilion-2560w.webp`, `s6-lotus-pond-2560w.webp`) and 3 icon-backed cards (WhatsApp, Email, Hours & Location).

### 2. Royal Temple Transitions & 5px-Step Flat-Colour Audit
- **Root-Cause Fix (`src/components/cinematic/Scene.tsx`)**: Removed `root.style.transform = "none"` inside `ScrollTrigger` `onUpdate`, which had overridden ScrollTrigger's pin-spacer offset transform and caused a 94% flat-cream gap right above `<Seam />`.
- **Seam & Lazy Mount (`src/templates/royal-temple/royal-temple.css`, `src/templates/royal-temple/sections/StorySection.tsx`, `src/components/cinematic/LazySceneGate.tsx`, `src/components/cinematic/ApproachScene.tsx`)**: Compacted `.rt-seam` to `72px`, upgraded `StorySection` to a 2-column framed layout on desktop (`lg:grid-cols-[320px_1fr]`) and removed initial `data-reveal` hiding on its header, expanded `LazySceneGate` `rootMargin` to `200% 0px`, and raised mobile hero name clearance to `max(112px, 14svh)`.
- **5px-Step Audit (`scripts/qa-shots.mjs`)**: Added `--px=5` and `--flat-max=0.60` (5-bit quantized colour check + low-variance guard) to `qa-shots.mjs`. Passed **2,401 fine 5px-step frames** per viewport (`390×844` and `1440×900`) with **0 dark gaps** and **0 flat frames**.

### 3. Dashboard, Editor & Policy Visual Review (`scripts/qa-auth-shots.mjs`)
- Seeded a local demo wedding (`KALASH_FORCE_LOCAL=1`) and captured `390×844` and `1440×900` screenshots of `/dashboard`, `/dashboard/[id]`, `/privacy`, `/terms`, and `/refunds` into `qa-out/polish2/`.
- **LivePreview Fix (`src/components/dashboard/LivePreview.tsx`)**: Caught and fixed `position: fixed` elements (`HeroChrome`, `.rt-garland`) escaping the editor's right-hand preview panel by adding a `transform: translateZ(0)` containing block.

### 4. Round 2 Gate Results
- `tsc --noEmit`: **0 errors**
- `eslint src --max-warnings=0`: **0 errors, 0 warnings**
- `vitest run`: **12 test files passed (53/53 tests)**
- `next build --webpack`: **Passed (45/45 static pages)**
- `scripts/audit-images.mjs`: **PASS (103 static assets, 0 runtime failures)**
- `scripts/qa-weight.mjs`:
  - `/`: **1.20 MB** first load (budget `1.20 MB`), **1.76 MB** journey, 0 hydration/console errors
  - `/demo/royal-temple`: **1.25 MB** first load (budget `1.50 MB`), **1.95 MB** journey, 0 hydration/console errors
- `scripts/qa-shots.mjs` (`qa-out/polish2/`): **PASS** across `/`, `/about`, `/contact`, `/demo/royal-temple` (5px-step flat-colour audit), plus `qa-auth-shots.mjs` for `/dashboard`, editor, `/privacy`, `/terms`, `/refunds`.
