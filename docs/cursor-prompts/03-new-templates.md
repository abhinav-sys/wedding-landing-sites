# TRACK 3 — TEMPLATE ENGINE + NEW TEMPLATES (art-directed skins beyond royal-temple)

Branch/worktree: `track/templates` → `..\kalash-wt-templates`. Starts after Foundation is merged. Parallel with 01, 02, 04, 05.

## Goal
Competitors ship 14 illustrated templates on one shared narrative skeleton. Kalash has one. Build a **data-driven template engine** so a new template = config + art, then ship two pilot templates (**rajasthani-palace** "Haveli at Dusk" and **kerala-temple** "Gopuram Festival") and bring the other five ids to a clean fallback. Royal-temple is bespoke (track 01) — do NOT touch it and do not port it to the engine.

## Ownership
`src/templates/engine/**` (new), `src/templates/{rajasthani-palace,kerala-temple,peacock-garden,minimal-floral,anand-karaj,lotus-pond,mughal-marble}/**`, `src/templates/generic/**` (the moved generic page; you may restyle/refactor it), `public/templates/{those ids}/**`, `src/components/art/**`, `scripts/optimize-art.mjs` (non-royal parts; add a per-template mode), `docs/ART_SPEC.md`, `docs/cursor-prompts/ART_ASSET_LIST.md` (§B only — append your findings), `tests/visual/templates-*.spec.ts`, `docs/track-reports/templates.md`. Not allowed: royal-temple, `schema.ts`, `registry.ts` (it already lists your ids — export your module from each folder's `index.tsx`), marketing, dashboard, invite logic.

## Reference patterns to implement (patterns only — no copied art/text/code)
One engine, many skins: hero with ambient sprites (lanterns/petals/diyas) → sticky "reveal" scene → colour-block chapters (invite, events as arch/oval frames, route/map, couple, RSVP, things-to-know, countdown, footer art) with a seam illustration between chapters. See `docs/REFERENCE_TEARDOWN.md` §2–3. Use the royal-temple v2 design language (`--kt-*` tokens, type scale, motion language) as the base and override per skin.

## Tasks

### T1 — Engine
`src/templates/engine/types.ts`:
```ts
export type FrameShape = "arch" | "oval" | "scallop" | "leaf";
export type SectionKey = "hero"|"reveal"|"invite"|"events"|"route"|"couple"|"story"|"gallery"|"family"|"dress"|"rsvp"|"shagun"|"venue"|"things"|"countdown"|"footer";
export type Skin = {
  id: TemplateId; meta: TemplateMeta;
  tokens: { palette: Record<string,string>; fonts: {display:string; label:string; body:string; hindi:string}; texture?: {src:string; opacity:number} };
  journey: { key: SectionKey; bg: string /*css colour or gradient*/; fg: "light"|"dark"; art?: ArtSlot; seamBelow?: ArtSlot; frame?: FrameShape }[];
  art: Record<string, ArtSlot>;           // hero layers, event frames, seams, ambient sprites
  ambient: { kind: "lantern"|"petal"|"diya"|"firefly"; countMobile: number; countDesktop: number; speed: [number, number] };
  motion: { revealY: number; revealDur: number; floatDur: number; scrub: number };
};
export type ArtSlot = { src: string; srcMobile?: string; alt: string; w: number; h: number; fallback: string /* css gradient/svg data-uri used until the art exists */ };
```
`engine/SkinRenderer.tsx` (client) renders `journey` using engine sections (`HeroSection`, `RevealSection`, `InviteSection`, `EventsSection` (arch/oval/scallop frames, per-event accent, "See the route", add to calendar), `RouteSection`, `CoupleSection`, `RsvpSection`, `ThingsSection`, `CountdownSection`, `FooterSection`) built **on the headless hooks** from `src/lib/invite` (`useInvite/useRsvp/useCountdown/useShare/useMusic/useCalendar`) and generic components from `src/components/invite/**` where they exist (track 02 is building them in parallel — import by path; until merged, provide a local minimal fallback and leave a `// swap to components/invite/<X> after merge` comment; list in `docs/change-requests/templates.md`). Motion helpers: `useReveal`, `AmbientRise` (copy the pattern from the design language; do NOT import from track 01's folders), `PinnedReveal` with the pin settings from the design language and the "outgoing never fades, incoming fades in" rule. Colour-block seams: scallop/mist/leaf edge via CSS masks, no dark gaps (same gap heuristic as `qa-shots.mjs`).
Engine unit tests: journey → rendered section order; art fallback used when file missing; no section renders for empty data.

### T2 — Pilot template 1: `rajasthani-palace` "Haveli at Dusk"
Palette (warm, saturated; verify AA): night teal `#0B3C49`, haveli terracotta `#C4553A`, marigold `#F29A1F`, jaali cream `#FFF1D9`, plum `#3A1B4A`, gold-light `#F2C45A`. Fonts: Cormorant Garamond display + Cinzel labels + Jost body + Tiro Devanagari (reuse royal-temple families; no new font loads). Journey: hero lantern sky over haveli → reveal pan down the facade to the courtyard → invite (teal, jaali texture) → events (oval frames, one illustrated scene per function; per-event accent) → route (big "open the map" ring button) → couple (arch cut-out frame) → RSVP (WhatsApp ring + on-site form) → things to know (icon tiles) → countdown (plum night) → footer (lit haveli at dusk). Art list and generation prompts: `ART_ASSET_LIST.md` §B1. Until art exists, every `ArtSlot.fallback` must produce a tasteful gradient/SVG-pattern version (test by rendering with the art dir empty).

### T3 — Pilot template 2: `kerala-temple` "Gopuram Festival"
Palette: temple green `#0E5A4D`, kasavu gold `#D9A441`, temple-lamp orange `#E8731C`, ivory `#FFF8E7`, deep maroon `#5A1020`, banana-leaf green `#3E7A2E`. Mood: South-Indian — nilavilakku oil lamps (ambient `diya`), kasavu border motif as section dividers, gopuram silhouette hero, Malayalam/Tamil-friendly labels optional (not required). Journey same skeleton with a vertical-lamp-lit reveal. Art list `ART_ASSET_LIST.md` §B2.

### T4 — The other five ids
`peacock-garden, minimal-floral, anand-karaj, lotus-pond, mughal-marble`: use the engine with a **tokens-only skin** (palette + fonts + texture + CSS ornaments, no new art) so they stop being identical generic pages, each with a distinct palette, divider ornament (SVG), frame shape and ambient kind. Mark them `meta.status:"preview"` (shown with a "More art coming" ribbon by track 05's gallery). Keep `generic` for any id that fails to load.

### T5 — Art pipeline + docs
Extend `scripts/optimize-art.mjs` with `--template <id>`: input `art-src/<id>/*.png`, outputs AVIF + WebP at 640/1080/1600/2560w and `-m` mobile crops into `public/templates/<id>/{scenes,layers}/` with a generated `manifest.json` (`bytes` per file) consumed by the weight test. Update `docs/ART_SPEC.md` with the per-template checklist (naming, sizes, mobile crop rules, licence record in `public/templates/<id>/ASSETS.md`).

## Acceptance
1. `/demo/rajasthani-palace` and `/demo/kerala-temple` render the full journey at 390x844 and 1440x900 **with and without art files** (screenshot both modes → `qa-out/templates/<id>-{m,d}-{art,fallback}.png` + sheets); `qa:shots` gaps `[]` for both; each frame looks designed (self-review against `docs/design/royal-temple-v2/*` for consistency of language).
2. `npm run qa:weight -- http://127.0.0.1:3000/demo/rajasthani-palace` (and kerala): first load ≤ 1.2 MB, journey ≤ 2.5 MB, hydration `[]` (fallback mode must be < 400 KB first load).
3. Each of the five token-only skins visibly differs (contact sheet `qa-out/templates/tokens-only.png`); no two share palette + ambient kind.
4. Engine unit tests green; typecheck/lint/test/build green; the royal-temple route is byte-identical in behaviour (`git diff` touches nothing under its folders).
5. Reduced motion respected; keyboard and contrast checks as in the shared rules; all copy through `t()` with keys registered via `registerMessages("<id>", …)` in your folders.
6. `docs/track-reports/templates.md` lists new art needed (ids from `ART_ASSET_LIST.md`), what renders with fallbacks, and engine extension points.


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
### 03 ROUND 2: ship 14 templates (supersedes "two pilots + fallbacks")
Scope change: every non-royal template must be a **fully art-directed skin** on the engine — no clean fallbacks left at the end. Keep existing ids (URLs/demos depend on them) and add 6 new ones.
**Ownership addition:** append-only edits to `TEMPLATE_IDS` in `src/lib/schema.ts` and to `src/templates/registry.ts` to add the 6 new ids (no other schema changes); `src/templates/<new ids>/**`, `public/templates/<new ids>/**`, demo seed entries for the new ids in the demo-seed file (if it lives in the store, raise a change request instead).
Gallery cards must look like `docs/design/pages/templates/` (poster, name, region tag, 4 swatches, font pair).

| id | Name | Palette (bg · accent · highlight · paper) | Display + label fonts | Motif set | Section transition |
|---|---|---|---|---|---|
| royal-temple | Royal Temple (track 01, bespoke) | #4A0E1E · #B8801A · #F29A1F · #FFF6E5 | Cormorant Garamond + Cinzel | kalash, bells, marigold garlands | gate-parting reveal, scallop seams |
| rajasthani-palace | Haveli at Dusk | #2B1A5C · #E07A5F · #F2C45A · #FBE3DC | Rozha One + Marcellus | jharokha, chhatri, lanterns | jharokha window wipe (clip-path) |
| kerala-temple | Gopuram Festival | #F7F0DC · #C9A227 · #2F5D3A · #7A1F2B | Lora + Marcellus SC | kasavu border, nilavilakku lamps, tiered roofs | kasavu border slide + lamp glow |
| south-indian-mandap (new) | Kalyana Mandapam | #E3A018 · #3E7B27 · #A32638 · #FFF4D6 | Yeseva One + Mukta | banana-leaf pillars, thoranam, kolam | thoranam garland drop |
| punjabi-phulkari (new) | Phulkari Baaraat | #C2185B · #F57C00 · #FFC107 · #FFF1E6 | Yatra One + Poppins | phulkari geometric embroidery, dhol, kalire | embroidery stitch-in (SVG stroke draw) |
| anand-karaj | Anand Karaj | #F6EEDB · #E8731C · #1F3A6B · #B8801A | Cormorant Garamond + Mukta | gurdwara domes (no religious symbols as decoration), saffron canopy | canopy unfurl |
| bengali-alpana (new) | Shubho Bibaho | #B71C1C · #FFFFFF · #F2C45A · #FFF8F0 | EB Garamond + Tiro Bangla | alpana, shola topor, conch | alpana radial bloom draw |
| mughal-marble | Mughal Garden | #F4F1EA · #1F5E4B · #B8801A · #C9D8CF | Cinzel Decorative + Cormorant Garamond | domes, cypress, charbagh channels, pietra-dura florals | water-channel reveal |
| lotus-pond | Lotus Pond | #0F6E7A · #F9DCC6 · #D9788A · #E9F3EF | Cormorant Garamond + Jost | lotus, ripples, koi | ripple dissolve |
| peacock-garden | Peacock Garden | #0B4F5C · #1B8A6B · #F2C45A · #EAF4EC | Playfair Display + Jost | peacock feathers, garden arches | feather-fan open |
| minimal-floral | Minimal Ivory | #FAF7F0 · #2B2B2B · #C8B68E · #FFFFFF | Italiana + Jost | hairline arch, single stem florals | hairline draw + soft fade |
| beach-destination (new) | Goa Sunset | #0F6E7A · #EBD9B4 · #F28C6B · #FFF7EC | Playfair Display + Jost | palms, waves, shells, sun disc | tide wipe (wave mask) |
| night-sangeet (new) | Night Sangeet | #140F3F · #2A1A4E · #F29A1F · #F2C45A | Marcellus + Jost | fairy-light strings, dholki, mehndi vines | twinkle-in + spotlight |
| modern-monochrome (new) | Modern Mono | #111111 · #FFFFFF · #A32638 · #E9E4DC | Bodoni Moda + Inter | oversized type, rules, one crimson accent | kinetic type slide, hard cuts |

Per skin: `tokens` (palette above + fonts via `next/font/google`, subset latin + needed script), `journey` order and frame shape, ambient sprite kind, motion values, `meta.previewCard` poster. Art: SVG/CSS-first (posters in `docs/design/pages/_html/assets/templates.js` show the intended silhouettes); raster art only where listed in ART_ASSET_LIST §C, with gradient/SVG fallbacks so every skin ships complete without new art. Fonts load only on that template's routes. Each skin passes qa:shots + qa:weight budgets.

---
## ROUND 2 ADDENDUM (overrides anything above where it conflicts)
- **Design direction:** `docs/design/pages/README.md` + `docs/design/pages/<page>/<page>-{mobile,desktop}.jpg` (HTML in `docs/design/pages/_html/`). Match layout, hierarchy, tokens, type and component style for every page you own; pages without a mockup are designed in code to the same visual language (README §Visual language). Real copy/data, never reword legal text.
- **Tool-agnostic:** this prompt runs in Cursor *or* Google Antigravity (see `docs/cursor-prompts/00-MASTER_PROMPT.md` → Who runs what). "Cursor agent" means "your IDE agent". Ignore the Figma link (out of quota).
- **Review gate (mandatory last step):** write `docs/reviews/<track>-REPORT.md` using `docs/reviews/README.md`, with screenshots of each built page at 390x844 and 1440x900 in `docs/reviews/shots/<track>/`, and typecheck/lint/test/build results. Then stop — do not merge, do not push.

