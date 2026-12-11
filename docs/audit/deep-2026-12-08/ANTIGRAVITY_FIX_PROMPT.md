# Antigravity task: make the Royal Temple demo and product pages client-ready (fix pass, ~60 min)

You are fixing a Next.js 16 + GSAP ScrollTrigger + Lenis + Supabase app called **Kalash** (₹999 animated Indian wedding invites). There is one template, `royal-temple`.

This is a **fix pass, not a redesign**. Do not add templates, do not touch payments, and do not restyle anything that is not listed below.

## Ground rules (non-negotiable)

1. **Branch and git.**
   - Work on branch `cursor/production-saas-6248`. Commit locally in small commits, one per checklist item or group: `fix(Dxx): …`.
   - **Do not push.** Do not deploy.
2. **Secrets.** Never open, print, edit or commit `.env.local` or `.dev.vars`. If a value is needed, read `process.env.X` in code and use a fallback.
3. **Order.** Work in this order: D01 → D10 (P0), then D11 → D23 (P1).
   - Timebox: if an item takes >6 minutes, finish the minimum acceptance, write the remainder into the report, and move on.
4. **Scope.** Do not delete CSS or assets you did not just replace. Every CSS removal must show up as "no visual change" in `qa:visual`.
5. **Use the real-user path.** No `Skip` clicks, no `navigator.webdriver` shortcuts and no `preview` flags in QA. Lenis must be on.

## Checklist

Every item has acceptance criteria (AC). `qa:visual` (section 3) must automate every AC marked ⚙.

### P0: client-visible

- **D01: Server-render the invite's first screen.**
  - **Files:**
    - `src/components/wedding/WeddingSite.tsx:33-41,66`
    - `src/templates/royal-temple/sections/Loader.tsx:55-63`
    - `src/components/cinematic/ApproachScene.tsx:219,298-299`
    - `src/app/demo/[templateId]/page.tsx`
    - `src/app/w/[slug]/page.tsx`
  - **Change:**
    - Replace the `useEffect(TEMPLATES[id]())` client import with a static import of royal-temple (or `next/dynamic(..., {ssr:true})`) so the SSR HTML contains the hero names and `<img>` tags.
    - Emit `<link rel="preload" as="image" imagesrcset=… imagesizes=…>` on the server for the sky and the temple (mobile and desktop variants, via `media`).
    - Make the temple `priority` and non-lazy with `fetchPriority="high"`.
    - Replace the flat `#E9D5EA` background with an inline base64 ≤1 KB blurred LQIP of the composed hero. Generate it once with sharp into a TS constant.
    - Keep the loader as an overlay on top of the SSR hero, not instead of it.
  - **AC:**
    - ⚙ `curl /demo/royal-temple` HTML contains the couple names and `s1-temple`.
    - ⚙ At 390×844 with 4× CPU and Fast 3G: first contentful frame styled (not "Loading invitation…") by ≤2.0 s, LCP ≤3.0 s.
    - ⚙ No frame at 1.5/3/6 s is >80% one flat colour.
- **D02: Image failures must never be silent.**
  - **File:** `src/components/cinematic/ResponsiveArt.tsx:67,98`
  - **Change:** On the first `onError`, drop the `<source>` elements and retry the plain `.webp` src. Only on the second failure set `failed`, and `console.error('[art-404]', src)`.
  - **AC:**
    - ⚙ 0 image responses ≥400 and 0 visible `<img>` with `naturalWidth==0`, on all audited routes at both viewports.
    - A unit test covers the fallback.
- **D03: Fonts must be identical in webpack and Turbopack builds.**
  - **Files:**
    - `src/lib/invite/fonts.ts`
    - `src/app/layout.tsx`
    - `src/app/demo/[templateId]/layout.tsx`
    - `src/app/w/[slug]/layout.tsx`
  - **Problem:** In `next build --webpack` the HTML carries a `__variable_*` class that does not exist in the CSS, so `--font-cormorant` is undefined and headings render in Jost.
  - **Change:**
    - Import `fonts.ts` exactly once, from the root layout, and apply the variable classes there.
    - Remove the per-segment imports.
    - Cut the 11 families down to the ones royal-temple actually uses.
  - **AC:**
    - ⚙ On both builds, the computed `font-family` of the hero names includes "Cormorant", "weds" includes "Pinyon", and Devanagari text includes "Tiro".
    - ⚙ Every `--font-*` var referenced in CSS resolves to a non-empty value.
- **D04: Restore deleted template classes.**
  - **File:** `src/templates/royal-temple/royal-temple.css`
  - **Change:** Re-add the rules deleted in commit `10d6a80`, scoped to `[data-template="royal-temple"]`. Use `git show 10d6a80 -- src/app/globals.css` to recover the exact rules: `.rt-script` (Pinyon), `.rt-title`, `.kalash-foil`, `.kalash-flame` and `.kalash-diya`.
  - **AC:** ⚙ The "undefined class" check reports 0 classes used in `src/templates/**` or `src/components/cinematic/**` that have no CSS rule and are not Tailwind utilities.
- **D05: Style the orphaned product pages.**
  - **Files:**
    - `src/components/dashboard/OnboardingWizard.tsx`
    - `src/components/dashboard/WallDesk.tsx`
    - `src/components/dashboard/ReferralDesk.tsx`
    - `src/app/dashboard/[id]/rsvps/page.tsx`
    - `src/app/dashboard/[id]/wall/page.tsx`
    - `src/app/dashboard/referrals/page.tsx`
    - `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/refunds/page.tsx`
    - the dead `src/styles/kalash-tokens.css`
  - **Problem:** These files use `bg-kt-*`/`text-kt-*`/`dash-kpi`, but `--kt-*` now only exists under `[data-template="royal-temple"]`.
  - **Change:**
    - Replace those classes with the product tokens and card styles already used on `/dashboard` (`--p-*`).
    - Define `dash-kpi`, or switch to the existing KPI card class.
    - Delete `kalash-tokens.css` only if nothing imports it.
  - **AC:**
    - ⚙ `rg "kt-" src/components/dashboard src/app/dashboard src/app/(privacy|terms|refunds)` returns 0.
    - ⚙ Every text node on these 7 routes has contrast ≥4.5:1 (≥3:1 if ≥24px).
    - They look like `/dashboard` in the contact sheet.
- **D06: Demo RSVP succeeds.**
  - **Files:** `src/templates/royal-temple/sections/RsvpSection.tsx`, and the RSVP hook in `src/lib/invite/`.
  - **Change:** When the wedding id starts with `wedding_demo_` (or `isDemo`), do not call `/api/rsvp`. Wait 600 ms, then show the real success state.
  - **AC:** ⚙ Submitting the demo RSVP shows the thank-you state, with 0 requests to `/api/rsvp` and no "Wedding not found".
- **D07: Valid WhatsApp links.**
  - **Files:**
    - `src/lib/utils.ts:20-23` (`whatsappLink`)
    - `src/templates/royal-temple/sections/VenueSection.tsx:148-149`
    - `RsvpSection.tsx` (whatsappHref)
    - demo data in `src/app/demo/[templateId]/page.tsx`
  - **Change:** If the phone has no digits, return `https://wa.me/?text=…`. Hide "Reply on WhatsApp instead" when there is no host number. Give the demo a sample number such as `919876543210`.
  - **AC:**
    - ⚙ Every `a[href*="wa.me"]` matches `^https://wa\.me/(\d{10,15})?\?text=`.
    - A unit test exists.
- **D08: Separate `demo` from `preview`.**
  - **Files:**
    - `src/app/demo/[templateId]/page.tsx:56`
    - `src/templates/royal-temple/sections/Loader.tsx:25,36,122`
    - `src/lib/invite/MusicEngine.tsx:18,59,73`
    - the music button component
  - **Change:**
    - `/demo` must not pass `preview`. `preview` is reserved for the editor iframe (D15).
    - The demo gets the loader → "tap to receive blessing" → music.
    - Replace the music button's "…"-looking glyph with a speaker/note icon and an animated 3-bar equaliser while playing. Use aria-label "Play music"/"Pause music".
  - **AC:**
    - ⚙ On /demo after the CTA tap, `document.querySelector('audio').paused === false` and the button label is "Pause music".
    - ⚙ The loader is visible at t=0 on /demo.
- **D09: Remove the grey boxes behind motifs.**
  - **Files:**
    - `public/**/motif-floral-corner.png`, `public/**/motif-kalash.png`
    - `src/templates/royal-temple/sections/StorySection.tsx:72,80`
    - `CountdownSection.tsx:98`, `FooterSection.tsx:37`
  - **Problem:** The PNGs have opaque RGB(229,229,229) backgrounds.
  - **Change:** Key out the background with sharp, using a flood fill from the corners with tolerance 18, then a feather of 1px. Alternatively, swap in the inline SVG used by the Loader. Export WebP/AVIF.
  - **AC:** ⚙ All four corner pixels of every `motif-*` asset have alpha=0.
- **D10: The gallery shows 4 distinct photos.**
  - **Files:** `src/app/demo/[templateId]/page.tsx:10-22`, `src/templates/royal-temple/sections/GallerySection.tsx:32`
  - **Change:**
    - Add 4 distinct demo photos under `public/templates/royal-temple/demo/`. Use licensed or CC0 photos and record the source and licence in `docs/ASSET_LICENSES.md`. If none are available offline, generate 4 distinct crops of the existing couple art with different framings and tints, and flag it in the report.
    - Grid `grid-cols-2 xl:grid-cols-4`.
    - Add top padding/scroll-margin ≥ header height.
  - **AC:**
    - ⚙ The gallery `img` srcs are unique.
    - ⚙ No grid row has a single orphan item at 1440.
    - ⚙ The heading's bounding box does not intersect the fixed header.

### P1: polish and trust

- **D11: Desktop countdown.**
  - **File:** `CountdownSection.tsx:34,45,53`
  - **Change:**
    - `xl:max-w-[720px]` grid with `gap-6`; each unit in a tile with its label.
    - Heading `xl:max-w-[640px]`, ≤2 lines.
  - **AC:** ⚙ No overlapping digit bounding boxes at 1440, and the heading is ≤2 lines.
- **D12: Scene seams.**
  - **Files:**
    - `src/components/cinematic/*`, especially the Invitation, Pheras, Mandap and Lotus scenes and their seams
    - `StorySection.tsx`
  - **Change:**
    - Every scene join gets an illustrated overlap element (garland, cloud bank or curtain edge from existing assets) covering ≥80 px across both scenes.
    - Fix the jharokha lower arches rendering as grey blobs over the invitation card date block (InvitationScene).
    - Keep text ≥24 px from scene edges. The "7:30 PM onwards" line must not be covered.
  - **AC:** ⚙ "Flat band" detector: in mobile frames every 300 px of scroll, no horizontal band ≥40 px tall with per-row colour std-dev <4 (except the top bar).
- **D13: Hero crossfade.**
  - **File:** `ApproachScene.tsx:116-158,446-463`
  - **Change:**
    - The names reach opacity 0 before the courtyard plate reaches 50% opacity.
    - The "Two families, one journey" label sits at top ≥ header bottom + 16 px.
  - **AC:**
    - ⚙ The label does not intersect the header.
    - The y≈500 frame shows no double names.
- **D14: Readable invitation card names.**
  - **File:** `src/components/cinematic/InvitationScene.tsx`
  - **Change:** Darker foil gradient and a 1 px maroon shadow.
  - **AC:** ⚙ Contrast ≥3:1 for the names.
- **D15: Editor preview iframe.**
  - **File:** `src/components/dashboard/LivePreview.tsx`
  - **Change:**
    - Render `<iframe src="/demo/royal-temple?preview=1">` at 390×844, scaled with CSS `transform` to fit the panel.
    - Send draft data with `postMessage`, and have the demo page listen only when `preview=1`.
  - **AC:**
    - ⚙ Inside the iframe, the hero names' font includes "Cormorant".
    - The temple is visible in the editor screenshot.
- **D16 + D17: Real posters on /templates and the landing phone.**
  - **Files:**
    - `src/components/marketing/TemplatesGallery.tsx:66`
    - `src/components/marketing/RoyalTemplePhonePreview.tsx:86-99`
  - **Change:**
    - Add `scripts/capture-posters.mjs`, which screenshots `/demo/royal-temple` at 390×844 (after load: hero, invitation and pheras) into `public/marketing/rt-poster-{1,2,3}.webp`, each ≤80 KB.
    - Use those posters instead of the stacked plates or the sky-only image, with a slow crossfade between them.
  - **AC:**
    - ⚙ No phone mock frame is >80% flat colour.
    - There is no seam line in the phone.
- **D18: Hindi coverage.**
  - **Files:**
    - `ApproachScene.tsx:339,362,462`
    - InvitationScene, the Events, RSVP and Venue sections
    - `FooterSection.tsx:83`
    - the i18n dictionary
  - **Change:**
    - Move every hardcoded string into `t()` with a Hindi entry.
    - Add an EN/हि pill to the top bar.
  - **AC:** ⚙ After switching to हि, ≥90% of visible text lines contain Devanagari, excluding names, dates and numbers.
- **D19: Honest landing copy.**
  - **Files:**
    - `src/app/page.tsx:283,378,446`
    - `src/components/marketing/FeatureMockups.tsx:32`
    - `TemplatesGallery.tsx:41`
  - **Change:**
    - Remove the fake testimonial, or label it "Sample".
    - Replace the payment claims with "Pay ₹999 by UPI · live within a few hours".
    - Replace `kalash.site` with the host from `NEXT_PUBLIC_SITE_URL`, falling back to `kalash.kalash-weddings.workers.dev`.
  - **AC:** ⚙ The page text contains none of "Meera & Kabir", "netbanking", "Secure checkout" or "kalash.site".
- **D20: Mobile hero richness.**
  - **File:** `ApproachScene.tsx:54-66,~230`
  - **Change:**
    - Ship 640w AVIF/WebP crops of the toran and fg urns for mobile (≤30 KB each, via `scripts/optimize-art.mjs`), and include them in the mobile layer list.
    - Render the mist at its natural aspect ratio, not stretched.
  - **AC:**
    - ⚙ The mobile hero has ≥5 decorative layers.
    - ⚙ The mobile first-load image weight is ≤700 KB.
- **D21: OG card.**
  - **File:** add `src/app/w/[slug]/opengraph-image.tsx` (and the same for /demo).
  - **Change:** A 1200×630 opaque card with names, date and the temple art.
  - **AC:** ⚙ The `og:image` response is 1200×630 and opaque.
- **D22: Dashboard polish.**
  - **Change:**
    - First-run checklist instead of all-zero KPI tiles.
    - One `coupleDisplayName()` helper used everywhere.
    - RSVP list as cards below 640px.
  - **AC:**
    - ⚙ No horizontal overflow at 390 on dashboard routes.
    - The name order is consistent.
- **D23: Small artefacts.**
  - **Change:**
    - `src/components/effects/AmbientRise.tsx`: make the particles soft petals or diyas (blur 1–2px, opacity ≤0.5), or remove them.
    - Events summary: use the format "12–15 February 2027 · 4 events".
  - **AC:** A unit test for the summary formatter.

## `npm run qa:visual` (add it; it is the gate)

Add `scripts/qa-visual.mjs` and the `package.json` script `"qa:visual": "node scripts/qa-visual.mjs"`. Use Playwright Chromium, which is already a dev dep.

1. Assume a running production server, via `npm run qa:serve` or a base URL passed as argv[2]. Run it once against the Turbopack build (`next build`), and confirm D03 once against `next build --webpack`.
2. Use two contexts:
   - mobile 390×844 at DPR 2, with CDP `Emulation.setCPUThrottlingRate 4` and Network Fast 3G (latency 562 ms, 1.6 Mbps down)
   - desktop 1440×900, unthrottled
3. Patch `navigator.webdriver = false` before page scripts, so Lenis runs.
4. Cover these routes:
   - `/`, `/templates`, `/demo/royal-temple` (full journey: wait for the loader, tap the CTA, then scroll in 300 px steps with Lenis-friendly wheel events, waiting 400 ms each)
   - `/login`, `/privacy`, `/terms`, `/refunds`
   - Authenticated routes, using the existing demo login from `scripts/qa-auth-shots.mjs` (`/api/auth/demo`, needs `ALLOW_DEMO_LOGIN=true` and `KALASH_FORCE_LOCAL=1` in the shell env, **not** by editing env files):
     - `/dashboard`, `/dashboard/new`
     - `/dashboard/<id>`, `/dashboard/<id>/rsvps`, `/dashboard/<id>/wall`
     - `/dashboard/referrals`
5. Run the checks marked ⚙ above, plus:
   - Console errors.
   - Fixed elements (header, bottom pill, music button) overlapping any CTA or heading.
   - Horizontal overflow.
6. Write the outputs:
   - `qa/visual/sheet.jpg`: one contact sheet, ≤2400 px wide and ≤1.5 MB. It shows the demo mobile frames at 1.5/3/6 s plus every 600 px, the demo desktop frames, and one thumbnail per other route. Failing checks get red boxes drawn on the frame with the defect id.
   - `qa/visual/defects.json`: `[{id, route, viewport, check, detail, rect?}]`.
   - Exit with code 1 if any P0 check fails.
7. Add `qa/visual/` to `.gitignore`.

## Gate (all must pass before you write the report)

```
npx tsc --noEmit
npm run lint
npm test
npx next build --webpack && (npm run qa:serve & ) && npm run qa:visual   # font check D03 on webpack
npm run build && (npm run qa:serve & ) && npm run qa:visual             # full run on Turbopack (what deploys)
```

Stop the server between runs. Do not run `deploy:cf`.

## Report

Write `docs/reviews/AUDIT-FIX-REPORT.md`. It must contain:

- A table: D01–D23 | status (done / partial / not done) | commit | evidence (defects.json check name, sheet region).
- Before/after numbers: LCP on throttled mobile, first styled frame time, image 4xx count, contrast failures, and Hindi coverage %.
- The final `qa/visual/sheet.jpg` path, and `defects.json` with 0 P0.
- Anything not done, and why, in one line each.

Do not claim anything that `qa:visual` does not show.
