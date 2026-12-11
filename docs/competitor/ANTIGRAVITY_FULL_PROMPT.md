> **FIRST:** Finish your current task. Section (d) below repeats the 14 fixes you are already doing, so skip the ones already done and verify only the rest. Then do (a) envelope, (b) sounds and (c) template pipeline, in that order. Assets are already in the repo at `public/audio/` and `docs/competitor/`. The owner adds `public/audio/shehnai-source.mp3`; if it is missing, build everything and leave the shehnai wired to that path.

# Kalash: 10X run (one prompt, do it all, no questions)

Repo: abhinav-sys/wedding-landing-sites, branch `cursor/production-saas-6248`. Run `git pull` first. Live: https://kalash.kalash-weddings.workers.dev. Stack: Next.js 16, GSAP, Lenis, Supabase, Cloudflare Workers through @opennextjs/cloudflare.
Our competitor (app.digiscaleup.in) feels far more premium, mainly because of its **envelope opening**. Our opening is a dark loader plus a 0.6 s circle wipe. Goal: royal-temple becomes a 10/10 invite that beats theirs, opens faster and sounds real, plus a pipeline so future templates come out fast and look consistent.
Read these before coding: `docs/competitor/TEARDOWN.md`, `docs/competitor/ENVELOPE_STRIP.jpg` (their opening, a frame every 100 ms) and `docs/competitor/COMPARE.jpg` (them against us). Decide anything unclear yourself, write the decision in the report, and keep going.

## Hard rules
- Never commit `.env.local` or `.dev.vars`, and never print secrets. Personal accounts only (abhinav-sys GitHub, Cloudflare account 263f65d7963ac5880d2ae8dd8c273b1d), never inchbrick or techkhaata. No paid services or plans, no domain, no Razorpay/Cashfree/Resend. Manual UPI stays.
- **Only royal-temple is live and listed.** The pipeline may scaffold other templates, but they stay `status:"draft"` and unlisted.
- One commit per item (`feat(envelope): …`, `fix(invite): …`), and push every 3–4 commits.
- **Every item gets BEFORE and AFTER screenshots at 390x844 and 1440x900** in `qa-out/10x/<nn>-<slug>/`. Use the real guest path: open the invite, tap, then scroll to the exact spot. Screenshots are the proof, not "gates pass".
- QA must run on the same OpenNext build that you deploy. If one item takes more than 45 minutes, write it down and move on.

## Assets (owner drops them, don't download)
- `public/audio/` (from the owner, prepared and loudness-normalised, MP3 mono 96 kbps):
  - `seal-break.mp3` (1.0 s)
  - `envelope-flap.mp3` (0.8 s)
  - `letter-slide.mp3` (1.1 s)
  - `blessing-shimmer.mp3` (2.5 s)
  - `temple-bell.mp3` (4.2 s)
  - `envelope-open.mp3` (5.2 s, all the cues above pre-mixed to the timeline below)
  - `ambience-birds.mp3` (8.4 s)
  - `shehnai-source.mp3` (a real shehnai track from Pixabay, Pixabay Content License)
  - `SOURCES.md`
- If a file is missing, keep the code path, play silence, and list it under "owner to-do" in the report. **Don't generate fake music again.** Today `temple-bell.mp3` in git is a 712-byte placeholder and `shehnai-loop.wav` is a 3 s 8 kHz synthetic file; delete both.
- Images: create any new art with your image tool in the royal-temple palette (ivory, maroon, antique gold, saffron), or build it with CSS/SVG. Every image goes through `assets:build` (item 3).

## Items, in this order

### 1. The envelope opening (P0, the main item)
Replace `Loader.tsx` and the circle wipe with `src/templates/royal-temple/opening/Envelope.tsx`, driven by **config** (item 3) so other templates can reuse it. **No video.** Use layered DOM, CSS and small images, so it is sharp at 3x, about 150 KB in total, and shows with no JS (SSR HTML). JS only adds the animation.

**Stage.**
- Mobile: full viewport.
- Wider than 768 px or in landscape: a 9:16 card, height 88dvh, centred, radius 20px, 1px gold hairline, shadow `0 40px 90px -30px rgba(60,20,10,.45)`, on a deep maroon velvet radial gradient with a faint mandala at 6% opacity.
- Put `container-type:size` on the stage and size everything in `cqw`/% so it scales without any breakpoints.

**Layers, back to front:**
1. Backdrop: warm radial gradient plus 12 slow drifting gold dust motes (CSS).
2. Envelope back with a liner: a maroon and gold paisley pattern, seen only when the flap opens.
3. **The letter card:**
   - Cream, about 300gsm look, with a deckled-edge mask and a gold foil border.
   - Ganesh line-art (`s3-ganesh-lineart.svg`), then "॥ श्री गणेशाय नमः ॥", then the names in Cormorant at a large size, then the date.
   - All real text from the invite data.
4. Front pocket: the side and bottom flaps (clip-path polygons) with an embossed floral paper texture (one avif/webp of 60 KB or less, `mix-blend-mode:multiply` at about 35%). Add soft inner shadows on the fold lines with gradients.
5. Top flap: a `clip-path` triangle with the same texture; its back face is the liner. It casts a drop-shadow on the body.
6. **The wax seal:**
   - Deep maroon, made 3D with layered radial gradients plus an irregular edge (an SVG turbulence mask or a small webp).
   - The couple's initials ("V & A") in a gold gradient with `background-clip:text` and a dark 1px drop-shadow, so they look stamped.
   - Built as **two halves**, so it can crack.
7. On the envelope front: "शुभ विवाह" in a gold gradient, the names, and the guest line from `?to=`, for example "For the Sharma family" in Pinyon Script. Add a "Tap the seal" hint with a pulsing ring.
8. Effects layer: a warm glow from the slit, conic-gradient rays and 18 petals or gold flakes (canvas or CSS).

**Idle (before the tap).** The seal breathes (scale 1 to 1.03 and back over 2.4 s, sine.inOut), a foil glint sweeps the title every 4 s, and the hint fades in at 600 ms. The tap target is the whole envelope. **Swiping up on the flap** drags the timeline from 0 to 0.35; past 0.25 it plays to the end.

**Timeline.** One GSAP timeline; t = 0 is the `pointerdown`:
| Time | Action | Ease |
|---|---|---|
| 0.00–0.12 | Seal pressed to scale .94; `navigator.vibrate?.(10)`; start `envelope-open.mp3` | power2.out |
| 0.12–0.55 | The seal halves split: rotate ∓14°, x ∓10%, y +6%, fade out by 0.70; 8 wax crumbs fall | power2.in |
| 0.30–1.10 | Flap rotateX 0 to -180° (origin top, perspective 1400px). At 90° (about 0.70) move it behind the letter. Its shadow on the body goes from .35 to 0. | power3.inOut |
| 0.55–0.95 | A glow comes out of the opening: opacity 0 to .85, scaleY .2 to 1 | sine.out |
| 0.95–1.75 | **The letter slides out**: y 0 to -62% of the envelope height, rotate -1.5° to 0 | expo.out |
| 1.55–2.35 | The envelope body drops: y +55%, rotate 3°, gone by 2.2 | power2.in |
| 1.75–2.65 | **The letter becomes the hero.** GSAP Flip from the letter's box to the hero card. The **same names node** carries on into the hero h1, with no fade. | power3.inOut |
| 2.20–2.85 | Gold bloom (peaks at .7 opacity, then fades), a burst of 18 petals; the shimmer plays at 2.20 and the bell at 2.40 | power2.out |
| 2.60 → | Shehnai fades in from 0 to 0.35 over 2 s (unless the guest has muted it) | linear |
| 2.85 | Remove the gate, start Lenis, move focus to the hero h1, start falling petals | n/a |

**Rules for the opening:**
- Content appears at 2.85 s or sooner; theirs takes about 6.5 s.
- A "Skip ›" button (44x44) in the top right from 0 s jumps to the end state.
- With `prefers-reduced-motion`: a 400 ms crossfade and no sounds.
- On a repeat visit in the same session, run a 1.2 s version.
- **Audio unlock:** create and `play()` both the cue and the music elements synchronously inside the `pointerdown` (music at volume 0, then ramp up), or iOS will block them. If audio fails, the animation must still run.
- Preload only the envelope texture and the seal art (`fetchpriority=high`). Start importing the scene code in the background while the guest looks at the envelope.

**Proof:**
- A frame strip at 390 and 1440 (a frame every 100 ms from the tap until 3.5 s), saved as `qa-out/10x/01-envelope/strip-390.jpg` and `strip-1440.jpg`.
- A Playwright `recordVideo` `.webm` of each.
- A side-by-side with `docs/competitor/ENVELOPE_STRIP.jpg`.

### 2. Real sound
- Make `shehnai-loop.mp3` from `shehnai-source.mp3`:
  - pick the calmest 30–38 s;
  - make the loop seamless (crossfade the tail into the head);
  - 0.5 s fade-in;
  - MP3, 64 kbps, mono, 44.1 kHz, loudness about -18 LUFS, **300 KB or less**.
- Move all audio to `public/templates/royal-temple/audio/` through `assets:build`.
- **Lazy loading:** nothing audio-related loads before the tap, except preloading `envelope-open.mp3` (63 KB) once the envelope is idle.
- `MusicEngine`:
  - keep the music toggle;
  - remember mute in `localStorage`;
  - pause when the tab is hidden and resume when it is visible;
  - duck the music to 0.15 while a cue plays.
- Optional: `ambience-birds.mp3` once at volume 0.12 when the lotus-pond scene comes into view.
- Write each file's source and licence in `docs/MUSIC.md`, copied from `SOURCES.md`.

### 3. Template pipeline (fast and consistent; only royal-temple is live)
- **Config file.** `src/templates/<id>/template.config.ts`, validated with zod against a `TemplateConfig` type:
  - `meta`: name, hindiName, tier, `status: "draft" | "preview" | "live"`, `listed`;
  - `tokens`: colours (bg, paper, ink, accent, gold, maroon), fonts (display, script, body, deva), type scale, radii, shadows;
  - `opening`: kind `"envelope" | "doors" | "scroll"`, plus its assets, timeline overrides and sound cues;
  - `scenes[]`: id, component, responsive assets, parallax;
  - `sections[]`: order and on/off;
  - `eventArt`: one image per event type (haldi, mehendi, sangeet, baraat, phere, reception);
  - `audio`: the music file and the cue files;
  - the `messages` keys for EN and HI.
- **Engine.** A shared engine `src/templates/engine/` renders the opening, scenes and sections from the config.
  - Move royal-temple onto it **with no visual change**: AFTER screenshots must match BEFORE within ±1% pixel difference.
  - The other 7 folders stay as `draft` and unlisted.
- **Scripts:**
  - `npm run template:new <id>`: scaffolds the config and sections, `public/templates/<id>/{scenes,layers,ui,audio,events}` and an `ASSETS.md` checklist. It defaults to `status:"draft"` and `listed:false`.
  - `npm run assets:build <id>`:
    - uses sharp to make avif and webp at widths 480, 828, 1080, 1440 and 1920;
    - uses ffmpeg to encode MP3 at about -18 LUFS;
    - writes `manifest.json` with the sizes;
    - **fails over budget**: hero 120 KB or less (mobile avif), scenes 90 KB or less each, event art 60 KB or less, opening 150 KB or less in total, music 300 KB or less, cues 40 KB or less.
  - `npm run template:check <id>`: validates the config, measures i18n coverage (100% target), runs the asset budgets, runs `qa:visual` at 360, 390 and 1440, and runs Lighthouse mobile.
- **Publish gate.** `/demo/<id>` returns 404 for drafts unless you are on localhost or signed in as ADMIN_EMAIL. The templates page lists `status:"live"` only.
- **Only write this down, don't build it:** `docs/ideas/CARD-AUTOFILL.md` (optional, later). It covers:
  - a photo of the printed card, compressed in the browser, sent to a free-tier vision model, which returns JSON in our wedding schema, then a confirm screen;
  - voice input through the browser Web Speech API (hi-IN and en-IN), which is free;
  - fallbacks, and the privacy note.

### 4. Event art and the photo-led reveal
- Each event card gets an illustrated vignette in the royal-temple style: Haldi, Mehendi, Sangeet, Saat Phere and Reception. Use an arch or jharokha frame, put the event name in Hindi hand-lettering **as real text over the art, not baked in**, keep each image 60 KB or less (avif), and lazy-load them.
- If the couple has uploaded a photo, the hero after the opening shows it in a gold arch frame. If not, show the temple scene. Add a falling-petals canvas: 20 petals, paused when off screen.

### 5. Polish (this morning's 14 fixes, merged with the items above)
Fix each one:
a. **Event cards at 1440:** stack "See the route" and "Add to calendar" at full width, min-height 44px, nowrap.
b. **The invite footer covers "Share this invite"** at 390 and 360: add bottom padding.
c. **`/login`:** hide "Continue with demo account" unless `NODE_ENV!=="production"` or `KALASH_FORCE_LOCAL=1`. Don't touch the Google flow.
d. **Orphans:**
   - shared CSS: `text-wrap:balance` on headings and names, `pretty` on paragraphs;
   - wrap the time and "IST" in nowrap ("Phere", "IST" and "Sharma" are alone on a line today).
e. **The venue section:**
   - one alignment for the whole section: centred on mobile, left in the desktop two-column layout;
   - the tabs get scroll-snap plus an edge fade, or they wrap; the third tab must be visible.
f. **Desktop scale:**
   - labels 13px or more, invite text sized with `clamp()`, and the card content vertically centred;
   - on 1024px and wider, the ₹999 bar becomes a centred pill no wider than 560px.
g. **Seams:**
   - remove the orange-dot strips, or replace them with a real garland overlapping both scenes;
   - no flat colour band taller than 40px;
   - "Two families, one journey" gets contrast of 4.5:1 or more and stays clear of the header;
   - hide the see-through plates over the trees in the approach scene.
h. **Tap targets:**
   - every control has a hit area of 44x44 or more (EN/हि, RSVP, ← All templates, Sign in);
   - on mobile, show "Create invite" once (the sticky bar only).
i. **Hindi:**
   - `?lang=hi` starts in Hindi and sets `<html lang="hi">`;
   - translate the venue line and "7:30 PM onwards";
   - no mixed-script half-lines;
   - coverage 100% (87% today).
j. **Accessibility:**
   - the swatches get `role="img"`;
   - decorative images get `alt=""` and `aria-hidden`;
   - the envelope is a real `<button>` with an accessible name;
   - Lighthouse a11y 95 or more.
k. **Leftovers:**
   - the 404 page shows "Back to home" once;
   - the landing sample link `/w/vihaan-ananya?to=Sharma` returns 404 today; point it to `/demo/royal-temple?to=Sharma`;
   - policy pages: tighten the gap under the title and use real sub-headings;
   - the sticky bar never covers the last paragraph.
l. **Delight (small):** "scratch to reveal" on the save-the-date (canvas, 3 gold hearts or diyas with the day, month and year), with a tap fallback and a reduced-motion fallback.

### 6. Speed: mobile Lighthouse LCP under 2.5 s (hard target)
- **Opening paint:**
  - the opening is SSR HTML;
  - the LCP element is the envelope texture or the title (avif 45 KB or less, preloaded);
  - fonts: only the 2 needed for the envelope, subset, with `font-display:swap` and `size-adjust` fallbacks.
- **Defer everything else:** all scene and GSAP-scroll code is a dynamic import after first paint; below-the-fold sections render through `LazySceneGate`; cut about 220 KB of unused JS.
- **Server and cache:**
  - TTFB is 690 ms today: make `/demo/royal-temple` static or cached at the edge;
  - set `Cache-Control: public, max-age=31536000, immutable` on `/_next/static/**`, `/templates/**` and `/marketing/**`.
- **Targets** (Lighthouse mobile on LIVE, after deploy): `/demo/royal-temple` perf 90 or more, **LCP under 2.5 s**, TBT under 200 ms, CLS under 0.05; home LCP under 2.5 s. The tap must be possible in **under 1.5 s on 4G and under 3 s on Fast 3G** with 4x CPU (today it is 3.4 s and 10.0 s). Measure it with a Playwright script and put it in `qa:visual`.

### 7. Make `qa:visual` strict, then run it
It must fail on:
- a button or link whose text wraps to more than one line;
- a heading or name whose last line is a single word;
- a section with mixed text alignment;
- a control smaller than 44x44;
- a horizontally scrolling row with no visible cue;
- an element covered by the fixed bars;
- `<html lang>` not matching the language;
- the LCP, CLS and time-to-tap budgets;
- any asset over budget;
- any audio request before the tap, except `envelope-open.mp3`;
- any console error.

Run it at 360, 390 and 1440 on the deploy build. It must pass because the defects are fixed, not because the checks are loose.

## Finish
- Gates: tsc, eslint, vitest and the build. Then `npm run deploy:cf` (Node 22, worker `kalash`, keep the existing secrets). Smoke-test every route live: 200, 0 console errors, 0 image 4xx and no horizontal overflow at 360.
- On LIVE, record the full guest path at 390 and 1440 (`.webm`) and save the frames to `qa-out/10x/live-final/`. Make one contact sheet, `qa-out/10x/SUMMARY.jpg`: the envelope strip, then before/after for items 1, 4 and 5a–5g.
- Write the report `docs/reviews/10X-REPORT.md`. For each item give the status (done, partial or skipped, with the reason), the commit hash and the screenshot paths. Also include:
  - Lighthouse mobile before/after for `/` and `/demo/royal-temple` (perf, LCP, TBT, CLS);
  - time-to-tap on 4G and on Fast 3G;
  - the total size of the opening;
  - the result of `qa:visual`;
  - the deploy version id;
  - an "owner to-do" list (for example, audio files missing);
  - an honest "still not 10/10" list.
