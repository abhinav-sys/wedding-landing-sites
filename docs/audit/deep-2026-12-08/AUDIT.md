# Kalash — client-readiness audit (royal-temple template + product pages)

- **Audited:** 8 Dec 2026 (IST).
- **Code:** box clone of the laptop repo, commit `22e2df5` plus 2 patches. That equals laptop `4d823e1`, which is what is deployed at https://kalash.kalash-weddings.workers.dev (version a080ff31).
- **No code was changed.** Nothing on the laptop was modified, committed or pushed, and no env or secret files were opened.
- **Two builds were tested:**
  - `next build --webpack`, the build the QA scripts use
  - `next build`, which is Turbopack (what OpenNext deploys)
- **The live site was tested too.**
- **Test conditions:**
  - Viewports: 390×844 (mobile, DPR 2) and 1440×900 (desktop).
  - The "mid-range Android" runs use Chrome CDP with 4× CPU and Fast 3G.
  - Lighthouse 12.8 mobile.
  - Lenis was left on: `navigator.webdriver` was patched false so smooth scroll actually runs.
  - Each run takes the real user path (loader, then CTA), not "Skip".
- **Evidence:**
  - `contact-sheets/A-first-screen.jpg`, `B-invite-defects.jpg`, `C-product-pages.jpg`
  - raw frames in `shots/`
  - Lighthouse JSON in `lighthouse/`
  - scripts in `tools/`

Severity: **P0** = a client or prospect will notice it in the first minute. **P1** = noticeable polish or trust problem. **P2** = minor.

## 1. Why "the first page of the demo has missing images" (exact root cause)

There were two separate causes, and the user saw both.

1. **Broken images (now fixed on live).** The previously deployed build rendered the hero layers through the old `ResponsiveArt`. It *invented* srcset widths and requested files that do not exist:
   - `s1-flag-1080w.*`
   - `s1-fg-left-1080w.*` and `s1-fg-right-1080w.*`
   - `s1-toran-left-1080w.*` and `s1-toran-right-1080w.*`

   On desktop, all 5 returned **404**. The browser then showed broken-image alt text ("Marigold toran left", "Saffron temple flag", "Foreground floral urn left/right") instead of the toran, flag and urns. Evidence: `shots/first-live-oldbuild/d-t3000.png` and Sheet A, left.
   - Fixed in code by `d2d81ca`, and live since the 4d823e1 redeploy. Re-run on live: 0 × 404 (`shots/first-live/`).
   - The Cursor smoke test reported "0 console errors" because it ran mobile only. Mobile drops those layers, so it never requested them.
   - **The defect class is still open.** `ResponsiveArt.tsx:67,98` sets `failed` on error, which makes the image opacity 0. Any future missing asset becomes a silent empty spot rather than a fallback, and no QA step checks for it.
2. **The first screen is empty or bare on a real phone (still true).** Run with 4× CPU and Fast 3G, cold cache:
   - 0–5.5 s: "Loading invitation…" on cream.
   - ~6 s: names on flat lilac `#E9D5EA`.
   - ~8–10 s: the art arrives.
   - LCP is 7.9 s, against 2.2 s for missingpieceinvites under the same conditions.
   - Root causes:
     - (a) `src/components/wedding/WeddingSite.tsx:33-41` loads the template with `useEffect(() => TEMPLATES[id]().then(...))` and renders the fallback at line 66. The server HTML for `/demo/*` **and `/w/[slug]` (real guest invites)** therefore has no hero, no `<img>` and no preload. Nothing can start downloading until JS boots.
     - (b) The preload `<link>` is injected by JS in `Loader.tsx:55-63`, and only for the mobile sky.
     - (c) The temple, which is the LCP element, is `priority={false} lazy` (`ApproachScene.tsx:298-299`).
     - (d) The placeholder is the flat `#E9D5EA` (`ApproachScene.tsx:219`), with no blurred LQIP.
   - Mobile also **intentionally drops** the toran, flag and foreground urns (weight budget filter, `ApproachScene.tsx:54-66`). So even when fully loaded, the phone hero has fewer ornaments than desktop, which also reads as "missing".

## 2. Defect table (most important first)

| ID | Page | Viewport | Sev | What's wrong | Root cause (file:line) | Exact fix |
|---|---|---|---|---|---|---|
| D01 | /demo/royal-temple, /w/[slug] | mobile (slow) | P0 | "Loading invitation…" for ~5.5 s, then names on lilac and art at 8–10 s. LCP 7.9 s (Lighthouse perf 57–58) | `WeddingSite.tsx:33-41,66` client-only template import. `Loader.tsx:55-63` JS-only preload. `ApproachScene.tsx:298-299` temple lazy. `ApproachScene.tsx:219` flat bg | Render the template on the server: static import of royal-temple in `WeddingSite` (or `next/dynamic` with `ssr:true`) so the hero HTML and `<img>` are in the SSR response. Add `<link rel=preload as=image imagesrcset>` for the sky and temple (mobile and desktop) in `demo/[templateId]/page.tsx` and `w/[slug]/page.tsx`. Make the temple `priority` with `fetchPriority=high` and not lazy. Replace `#E9D5EA` with an inline 24px blurred base64 LQIP of the composed hero. Target: LCP < 3.0 s on 4×CPU / Fast 3G |
| D02 | /demo (old live) and any future missing asset | desktop | P0 | Broken-image alt text in place of toran, flag and urns (seen by the owner). Fixed on live, but failures are now hidden silently | Old ResponsiveArt invented `-1080w` variants (fixed d2d81ca). `ResponsiveArt.tsx:67,98` turns any error into opacity 0 | On `onError`, swap `<source>`s out and retry the plain `.webp` `src` (a known-existing file). Only hide after the second failure, and `console.error` the URL. qa:visual fails on any 4xx image or `naturalWidth==0` |
| D03 | Invite (all) | all | P0 | Names and headings render in **Jost (sans)** instead of Cormorant in the `--webpack` build, the one the QA scripts screenshot. Turbopack/live is correct, so QA and the real site disagree | next/font class mismatch: the HTML carries `__variable_ded346` but the CSS defines `__variable_4a59df`, so `--font-cormorant` is undefined. Fonts come from `src/lib/invite/fonts.ts`, imported by two segment layouts (`demo/[templateId]/layout.tsx`, `w/[slug]/layout.tsx`) | Import `fonts.ts` once from `src/app/layout.tsx` and expose `inviteFontClassName` there (or on the invite wrapper via one shared server layout). Then assert in qa:visual that `getComputedStyle(h1).fontFamily` contains "Cormorant" on **both** builds. Also trim the 11 families to the ones royal-temple uses |
| D04 | Invite: hero "weds", Invitation, EventFlipCard | all | P0 | The "weds" script line falls back to the body font | Phase 1 (`10d6a80`) deleted `.theme-royal-temple .rt-script{font-family:var(--font-pinyon)}` from `globals.css`. `rt-title`, `kalash-foil`, `kalash-flame` and `kalash-diya` are also used but undefined (ApproachScene:354, InvitationScene, EventFlipCard, Motifs, EnvelopeIntro, Timeline, Generic) | Re-add these rules in `src/templates/royal-temple/royal-temple.css`, scoped to `[data-template="royal-temple"]`. Add an "undefined class" check to qa:visual |
| D05 | /dashboard/new, /dashboard/[id]/wall, /dashboard/[id]/rsvps, /dashboard/referrals, /privacy, /terms, /refunds | all | P0 | Unstyled screens: no colours, borders or cards. Wall empty-state contrast is 1.37:1 and the gold labels 2.43:1. `dash-kpi` is undefined | Phase 1 scoped all `--kt-*` vars to `[data-template="royal-temple"]` (`src/templates/royal-temple/tokens.css`). `src/styles/kalash-tokens.css` is imported nowhere, so `bg-kt-*`/`text-kt-*` in OnboardingWizard, WallDesk, ReferralDesk and those pages resolve to nothing | Migrate those components to the product `--p-*` tokens and the dashboard card classes used on /dashboard. Delete or derive the dead `kalash-tokens.css`. Add these 7 routes to the auth screenshot list |
| D06 | /demo RSVP | all | P0 | The prospect fills in the RSVP, presses Send and sees red "Wedding not found" | POST `/api/rsvp` for `wedding_demo_royal-temple` returns 404 (no DB row). RsvpSection submit path | In demo mode, short-circuit the submit: simulate success after 600 ms and show the real thank-you state; never call the API |
| D07 | /demo RSVP + Venue | all | P0 | "Reply on WhatsApp instead" and "Share on WhatsApp" open `https://wa.me/91?text=…`, which is an invalid number | Demo data `whatsappNumber:""`. `whatsappLink()` (`src/lib/utils.ts:20-23`) prefixes 91 to an empty string. `VenueSection.tsx:148-149` | `whatsappLink`: if there are no digits, return `https://wa.me/?text=…` (share picker). Give the demo a sample number, or hide the reply button when the number is empty. Unit test it |
| D08 | /demo | all | P0 | No loader or "tap to receive blessing" moment, and **music never plays**: the button toggles nothing and stays "Play music". The button looks like a "…" more-menu | `demo/[templateId]/page.tsx:56` passes `preview`. `Loader.tsx:25,36` skips the loader in preview (added 517a1d0 for QA). `MusicEngine.tsx:18,59,73` returns null in preview | Split `preview` (editor iframe only) from `demo`. The demo gets the full loader, CTA, music and haptics. Give the music button a note/speaker icon with an animated equaliser while playing |
| D09 | Invite Story/Countdown/Footer | all | P0 | Visible opaque grey squares behind the floral corners and the kalash motif | `motif-floral-corner.png` and `motif-kalash.png` have opaque RGB(229,229,229) backgrounds. Used at `StorySection.tsx:72,80`, `CountdownSection.tsx:98` and `FooterSection.tsx:37` | Re-export with real alpha (BiRefNet/rembg, then trim), or use the inline SVG motif the Loader already uses. qa:visual: corner-pixel alpha check on all `motif-*` assets |
| D10 | Invite Gallery | desktop (also mobile) | P0 | The same couple photo ×4. On desktop the grid is 3+1 orphan, and the heading sits under the sticky header | `demo/[templateId]/page.tsx:10-22` maps every gallery URL to `RT_COUPLE`. `GallerySection.tsx:32` uses `xl:grid-cols-3` with 4 items | Ship 4 distinct demo photos (licensed stock). Grid `grid-cols-2 xl:grid-cols-4`. Add scroll-margin/top padding equal to the header height |
| D11 | Invite Countdown | desktop | P1 | The digits run together ("67212210") and the heading wraps to 4 lines | `CountdownSection.tsx:45` `max-w-[342px]` with `xl:text-[72px]` digits (line 53). Heading `max-w-[300px] xl:text-[64px]` (line 34) | `xl:max-w-[720px]`, gap-6, digits in boxed tiles with labels. Heading `xl:max-w-[640px]` |
| D12 | Invite scene joins | mobile | P1 | Flat bands and half scenes: a peach band with "7:30 PM onwards" cut by the next scene (y≈5300), a mandap→lotus strip (y≈7100) and a lilac band before Story (y≈8900). Desktop y≈3500: grey arch blobs over the card bottom, then a hard cut to a sky strip | Section heights and pin spacing do not match plate heights. Seam elements use flat colours. InvitationScene jharokha lower plate | Every join gets an illustrated cover (floral garland, cloud or curtain) overlapping both scenes by ≥80 px. No flat colour band >40 px. Text never within 24 px of a scene edge. qa:visual: "flat band" detector on every 300 px frame |
| D13 | Invite hero → approach | mobile | P1 | The crossfade double-exposes the names over the courtyard. "Two families, one journey" sits under the sticky header (top 3%) | `ApproachScene.tsx:116-158` timeline overlap. Label at `ApproachScene.tsx:446-463` | Names fully out (opacity 0) before the courtyard passes 50%. Label top ≥ header height + 16 px |
| D14 | Invitation card | mobile | P1 | Foil-gold "Ananya" on ivory is unreadable (~1.6:1) | InvitationScene foil gradient on the card | Use a darker gold `#8A6A1F` → `#B8892B` gradient with a 1 px maroon text-shadow. Contrast ≥ 3:1 for large text |
| D15 | Editor /dashboard/[id] | desktop | P1 | Live preview renders in Inter, with desktop layout squeezed into a 330 px panel; the temple is hidden | `LivePreview.tsx` renders the template inline: no `inviteFontClassName`, window viewport, and ScrollTrigger on window while the panel scrolls | Replace with `<iframe src="/demo/[id]?preview=1&wedding=…">` at 390×844, scaled to fit. postMessage the draft data |
| D16 | /templates | desktop | P1 | The card's phone shows only a sky gradient, and the card is half empty | `TemplatesGallery.tsx:66` uses `s1-sky-m-1080w.webp` | Use a real composed poster captured from the demo at 390 px (and a 6 s muted loop video) |
| D17 | / landing hero phone | desktop | P1 | The phone mock pans through separate plates with visible hard seams | `RoyalTemplePhonePreview.tsx:86-99` stacks plates | Same as D16: one captured poster or video |
| D18 | Invite | all | P1 | Hindi toggle: only in the footer. After switching, 146 of 240 text lines stay English | Hardcoded strings, e.g. `ApproachScene.tsx:339,362,462` ("Together with our families", "weds", "Two families, one journey"), "WITH THE BLESSINGS OF", "THE CELEBRATIONS", "Will you bless us?", "See the route", "Add to calendar". Toggle at `FooterSection.tsx:83` | Move all copy into the `t()` dictionary with hi entries. Add an EN/हि pill in the top bar. qa:visual: after switching to hi, ≥90% of visible lines contain Devanagari or are names/dates |
| D19 | / landing | all | P1 | Trust: fake testimonial "Meera & Kabir · 240+ guests" (`page.tsx:283`). "UPI, cards & netbanking supported" (`page.tsx:378`) and "Secure checkout" (`page.tsx:446`), though payment is manual UPI. Fake domain "kalash.site" (`FeatureMockups.tsx:32`, `TemplatesGallery.tsx:41`) | Copy | Remove the testimonial (or mark it "Sample"). Say "Pay by UPI, activated within X hours". Use the real domain from `NEXT_PUBLIC_SITE_URL` |
| D20 | Invite hero | mobile | P1 | The phone hero is plainer than desktop: no toran, flag or urns. Mist plates are stretched 6.5× (blurry) | `ApproachScene.tsx:54-66` slim filter. Mist forced to full-bleed cover (line ~230) | Ship 640 w toran and urn crops (≈25 KB each, AVIF) on mobile. Render mist at natural aspect, tiled |
| D21 | /w/[slug] share | — | P1 | WhatsApp/OG preview image is a transparent couple cut-out, which shows on black in WhatsApp | OG image = `s2-couple-700w.webp` | Add a 1200×630 JPG OG card with names, date and temple (route `opengraph-image.tsx`) |
| D22 | /dashboard | all | P1 | Zero-state KPI tiles everywhere. Name order differs ("Ananya & Vihaan" vs "Vihaan & Ananya"). The mobile RSVP table needs horizontal scroll | Dashboard pages | Show a first-run checklist instead of 0 tiles. Use one `coupleDisplayName()` helper. Mobile RSVP list as cards |
| D23 | Invite | all | P1 | Stray orange dots (AmbientRise) read as rendering artefacts. The events summary reads "Friday – Monday, 15 February 2027" | AmbientRise particle styling. Events summary formatter | Make particles soft diyas or petals with blur and lower opacity, or remove them. Summary: "12–15 February 2027 · 4 events" |
| D24 | /login | — | P2 | "Email me a sign-in link" is offered, but Resend may not be configured (not tested, to avoid sending mail) | Env-dependent | Hide the magic-link option unless `RESEND_API_KEY` is present server-side |
| D25 | Invite | desktop | P2 | `useViewport` defaults to 390, so desktop first paints the mobile layout, then swaps | `useViewport` default | Derive the initial layout from CSS media queries or a UA hint on the server |

## 3. What is fine (measured)

- **Scroll smoothness:** 58–60 fps with Lenis on, even at 4× CPU. No long tasks >100 ms and no unloaded images during scroll. **The problem is the first load, not scrolling.**
- **Layout stability:** CLS is 0 on every page.
- **Overflow:** no horizontal overflow on public pages.
- **Links:** no broken internal links. Only the CSV export returns 401 without a cookie, which is expected.
- **Lighthouse (mobile):**

  | Page | Perf | LCP | TBT |
  |---|---|---|---|
  | `/` | 76–80 | 4.0 s | — |
  | `/demo` | 57–58 | 6.3–7.6 s | 670–770 ms |
  | `/templates` | 73–77 | — | — |

  - Render-blocking resources cost 600–750 ms.
  - Image delivery could save 294–468 KiB.

## 4. Benchmark gaps vs missingpieceinvites (ayodhya, city), tested the same way

1. **First frame.** Theirs is server-rendered and styled at 1.5 s, with names on a brand colour, and LCP is 2.2 s. Ours shows "Loading…" until 5.5 s and LCP is 7.9 s.
2. **Motion.** Their hero has living ambient motion (lanterns spring in, then float on a 5 s loop) the moment it appears. Ours is static until you scroll.
3. **Fonts.** They use 3–4 display fonts consistently. We ship 11 families, and they break in one build (D03, D04).
4. **Demo works end to end.** They have a persistent "Buy Now | ₹price" pill, working music, and valid one-tap WhatsApp and Maps. Our demo RSVP errors, music is dead and the WhatsApp numbers are invalid (D06–D08).
5. **Seams.** Each chapter is one idea, and illustrations cover every join. Ours shows flat bands and half scenes (D12).

Where we can win: they ship 10–20 MB and watermark their demos. If D01 is fixed, Kalash can be the faster, lighter invite.

## 5. Not verified / limits

- **Devices:** no real Android or iPhone; I used CDP throttling on box hardware, so the Lighthouse numbers are indicative.
- **Login and mail:** Google OAuth was not tested. Magic link was not sent.
- **Cloudflare worker size:** taken from `docs/reviews/DEPLOY-REPORT.md`, not measured.
- **Editor iframe/ScrollTrigger behaviour:** inferred from code and screenshots.
- **D03 (webpack font mismatch):** observed, and the exact bundler cause is not proven. The fix must be confirmed by the font assertion on both builds.
