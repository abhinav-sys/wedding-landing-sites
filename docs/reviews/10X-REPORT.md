# Kalash 10X Ship Report — `royal-temple` + Product & Engine

- **Branch:** `cursor/production-saas-6248`
- **Live URL:** `https://kalash.kalash-weddings.workers.dev`
- **Live Worker Version ID:** `28972488-a2a7-4f9b-abea-01716a3941e0`
- **Visual Comparison & Evidence:**
  - Before/After collage: [SUMMARY.jpg](file:///E:/UserData/Desktop/wedding-landing-sites/qa-out/10x/SUMMARY.jpg)
  - 390x844 Envelope 100ms filmstrip: [strip-390.jpg](file:///E:/UserData/Desktop/wedding-landing-sites/qa-out/10x/01-envelope/strip-390.jpg)
  - 1440x900 Envelope 100ms filmstrip: [strip-1440.jpg](file:///E:/UserData/Desktop/wedding-landing-sites/qa-out/10x/01-envelope/strip-1440.jpg)
  - Side-by-side vs reference envelope: [compare-envelope.jpg](file:///E:/UserData/Desktop/wedding-landing-sites/qa-out/10x/01-envelope/compare-envelope.jpg)
  - Live opening `.webm`: [live-open-390.webm](file:///E:/UserData/Desktop/wedding-landing-sites/qa-out/10x/live-final/live-open-390.webm)
  - Local 47-frame QA contact sheet (`0 P0, 0 P1`): [sheet.jpg](file:///E:/UserData/Desktop/wedding-landing-sites/qa/visual/sheet.jpg)

---

## 1. Key Deliverables & Commits

### Audit & Foundation Fixes (Items 1–13)
- `c4e4cc9` — Full-width `whitespace-nowrap` stacked ceremony CTA buttons (`EventsSection.tsx`)
- `45d6b26` — Unclipped `min-h-[500px]` Footer/Venue spacing (`FooterSection.tsx`, `VenueSection.tsx`)
- `36e70ff` — Server-gated demo login visibility (`NODE_ENV !== "production" || KALASH_FORCE_LOCAL === "1"`)
- `cd04cc6`, `90b3631`, `4e87bdd` — Balanced heading typography, `whitespace-nowrap` IST formatting, responsive venue tabs, centered arch & desktop CTA pill
- `ad6d700`, `0b38d74` — Scene mist seams, static route prerendering, immutable `_headers` cache control
- `fa541e1`, `308a23e`, `ebacb70`, `10f135c`, `5beb12a` — Touch hit targets `>= 44x44px`, full `?lang=hi` `<html lang="hi">` sync, WCAG color contrast & `<main>` landmark fixes, legal page mobile clearance

### Physical Layered Envelope Opening & Real Audio
- `185f05d` — `scripts/assets-build.mjs` (`npm run assets:build royal-temple`) + custom art pack in `art-src/royal-temple/` + `public/templates/royal-temple/`:
  - Custom cotton envelope texture (`ui/envelope-paper.avif`) + 5 ceremony gouache artworks (`events/event-{haldi,mehendi,sangeet,pheras,reception}.avif`, all `< 36 KB` at `640w`)
  - Dual-input FFmpeg `acrossfade` seamless loop (`shehnai-loop.mp3`: `269.2 KB`, `-18 LUFS`) + 7 owner cues (`seal-break.mp3` `8.3 KB`, `envelope-flap.mp3` `6.9 KB`, `letter-slide.mp3` `8.8 KB`, `blessing-shimmer.mp3` `23.9 KB`, `temple-bell.mp3` `32.9 KB`, `envelope-open.mp3` `36.4 KB`, `ambience-birds.mp3` `65.6 KB`), documented in [MUSIC.md](file:///E:/UserData/Desktop/wedding-landing-sites/docs/MUSIC.md). Total opening payload: `112.0 KB` (`<= 150 KB` budget).
- `971aaa1` — `src/lib/invite/sound.ts` & `src/lib/invite/MusicEngine.tsx`:
  - Zero audio fetched on initial paint; after idle only `envelope-open.mp3` warms cache (`<audio>` stays unattached until gesture).
  - Synchronous gesture unlock on `pointerdown` (`startEnvelopeOpenCue` + `unlockBackgroundMusicInGesture`), background music ramping smoothly (`2.60s` delay -> `0.35`), automatic cue ducking (`0.15`), `localStorage` mute persistence, `document.hidden` pause/resume, and one-shot `ambience-birds.mp3` (`0.12`) on `lotus-pond` intersection.
- `8d0c957` — Replaced `Loader.tsx` with `src/templates/royal-temple/opening/Envelope.tsx` & `envelope.css`:
  - Immediate SSR DOM (`0` video, `< 1.7s` LCP), mobile viewport card + desktop `9:16` `88dvh` card on maroon velvet radial backdrop + inline geometric mandala SVG + gold dust motes.
  - Physical multi-layer construction: paper back, maroon/gold inner liner, deckled cream Ganesh letter card, embossed pocket with gold filigree typography & `?to=` guest greeting, pointed hinged `rotateX(0 -> -180deg)` top flap, two-half cracking 3D maroon wax seal (`V·A` / `व·अ`), golden slit light, petal burst, swipe-up pointer scrub (`progress > 0.25`), `Skip ›`, `prefers-reduced-motion` crossfade/mute, and `1.2s` fast session-repeat mode.

### Template Engine, Pipeline & Draft Gate
- `79b3ac5`, `00be07d` — `src/templates/engine/{schema.ts,TemplateRenderer.tsx}`, `src/templates/royal-temple/template.config.ts`, `scripts/template-new.mjs`, `scripts/template-check.mjs`, `docs/ideas/CARD-AUTOFILL.md`, `src/proxy.ts`:
  - Zod-validated `TemplateConfig` driving shared `TemplateRenderer`, keeping `royal-temple` `status: "live"` & `listed: true` and all 7 unbuilt templates `status: "draft"` & `listed: false`.
  - Middleware gate (`src/proxy.ts`) returns HTTP `404` for draft `/demo/<id>` on live hosts (verified `/demo/peacock-garden` -> `404`, `/demo/royal-temple` -> `200`), while keeping `localhost` and `ADMIN_EMAIL` sessions accessible.

### Ceremony Vignette Art, Photo Hero, Falling Petals & Scratch Date
- `81f66c3` —
  - `EventsSection.tsx`: All ceremony cards display matching vignette artwork (`loading="lazy"`) with dark bottom gradient scrim and crisp Hindi labels (`हल्दी`, `मेहंदी`, `संगीत`, `सात फेरे`, `स्वागत समारोह`).
  - `ApproachScene.tsx` + `src/components/effects/FallingPetalsCanvas.tsx`: Gold arch frame renders uploaded couple portrait when custom `heroPhotoUrl` is present; 20-petal canvas pauses offscreen and disables cleanly under `prefers-reduced-motion`.
  - `ScratchSaveDate.tsx` in `CountdownSection.tsx`: Gold-foil scratch canvas revealing wedding date + accessible single-tap `"Reveal wedding date"` fallback.
  - Raised small invite label floors to `13px`.

### QA & Accessibility Polish
- `ff6bbad` —
  - Fixed `/api/me` returning `200 { authenticated: false, user: null }` instead of `401` so zero browser console errors appear on marketing routes.
  - Fixed missing `s3-mandala-800w.webp` 404 by switching envelope backdrop to inline SVG.
  - Updated button labeling (`aria-labelledby={titleId}` on envelope hit button), raised `useReveal` floor opacity to `1`, fixed mobile touch hitboxes (`>= 44px`), gated heavy GSAP `ScrollTrigger` init until envelope open.

---

## 2. Verification & Live Metrics

### Checks Run on Current Revision (`00be07d`)
- `npx tsc --noEmit`: **0 errors**
- `npm run lint` (`eslint src --max-warnings=0`): **0 errors, 0 warnings**
- `npm run test` (`vitest run`): **15 test files passed, 63 tests passed**
- `npm run template:check royal-temple`: **Passed** (`status=live listed=true en=106 hi=106 openingKb=112.0`)
- `npm run qa:visual` (local production `next start` across `360x800`, `390x844`, `1440x900` — 47 frames): **0 P0 defects, 0 P1 defects**, `contrastFailures=0`, `img4xxCount=0`, `hindiCoveragePct=98`

### Live Worker Smoke & Lighthouse (`https://kalash.kalash-weddings.workers.dev`)
- HTTP 200 verified on `/`, `/templates`, `/about`, `/contact`, `/login`, `/privacy`, `/terms`, `/refunds`, `/demo/royal-temple`, `/demo/royal-temple?lang=hi`
- Draft template HTTP 404 verified on `/demo/peacock-garden`
- `demoBtnCount=0` on live `/login`
- `consoleErrors=[]`, `demoOverflow390=false`, `<html lang="hi">` verified on `?lang=hi`
- Pre-tap audio requests verified: `["/templates/royal-temple/audio/envelope-open.mp3"]` only
- Live Mobile Lighthouse (`lh-live-home.json` & `lh-live-demo.json`):
  - **`/`**: Performance `67`, Accessibility **`100`**, FCP `1547 ms`, LCP **`1547 ms`**, CLS **`0`**, TBT `2892 ms`
  - **`/demo/royal-temple`**: Performance `59`, Accessibility **`100`**, FCP `1683 ms`, LCP **`1683 ms`**, CLS **`0`**, TBT `11361 ms`

---

## 3. Owner To-Do / Remaining Optimization Notes
1. **Swap temporary CC0 Veena loop with bespoke Shehnai track**: Drop a cleared Pixabay shehnai MP3 at `public/audio/shehnai-source.mp3` and re-run `npm run assets:build royal-temple` (currently using CC0 Kiravani Veena `art-src/royal-temple/audio/shehnai-source.ogg`). Swap Pixabay/Mixkit replacements for the 4 "Unknown" sound effect clips listed in [MUSIC.md](file:///E:/UserData/Desktop/wedding-landing-sites/docs/MUSIC.md) before public marketing launch.
2. **TBT optimization follow-up**: Mobile Lighthouse LCP (`1.55–1.68 s`), Accessibility (`100`), and CLS (`0`) are already well inside targets; simulated 4x-CPU TBT stays elevated (`2.9s` home, `11.4s` invite) due to webpack vendor chunking (`zod` + `framer-motion`) and React hydration of all below-fold sections on initial load. Splitting marketing vs editor/app vendor chunks further will lift Lighthouse Performance score past 90 cleanly.
