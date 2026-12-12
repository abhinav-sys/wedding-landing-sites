# Cursor prompts (Agent mode), run in order on branch cursor/production-saas-6248. One prompt per chat. Commit after each one passes.

## P1 — Art pipeline + flagship spec (no visuals yet)
We are rebuilding ONE flagship template, royal-temple, to beat the reference reel and WedInvite Global "Cinematic Divine". Today it uses hand-coded SVG (src/components/art/Motifs.tsx) and looks flat. Switch it to layered painted raster art.

1. Create public/templates/royal-temple/ with subfolders scenes/, layers/, ui/, audio/. Add docs/ART_SPEC.md listing every asset slot below, with pixel size, format, transparency, max KB and the source/licence column (also append to ASSETS_LICENSES.md):
   - s1-sky.avif 2560x1440 opaque ≤180KB (dawn sky, soft clouds)
   - s1-mist-back.webp, s1-mist-front.webp 2560x900 transparent ≤90KB each
   - s1-temple.webp 1600x1100 transparent ≤220KB (Nagara-style shikhara temple, saffron flag as a SEPARATE layer s1-flag.webp 200x160)
   - s1-toran-left.webp / s1-toran-right.webp 700x1100 transparent (marigold + jasmine garland with brass bells; bells as separate s1-bell.webp 120x260 so they can swing)
   - s1-corner-floral-left/right.webp 600x600 transparent
   - s2-approach.avif 2560x1440 opaque (temple courtyard, white path, flower urns) + s2-couple.webp 700x1000 transparent (bride red lehenga, groom ivory sherwani, from behind, walking)
   - s3-jharokha-frame.webp 2560x1440 transparent centre (carved ivory/gold scalloped arch, centre cut out)
   - s3-ganesh-lineart.svg (single-colour line art, our own drawing or licensed)
   - s4-garden-pavilion.avif 2560x1440 + s4-peacock-left/right.webp transparent
   - s5-mandap.webp 1800x1400 transparent (floral mandap, red/gold drapes)
   - s6-lotus-pond.avif 2560x1440 + s6-elephant.webp 1400x1200 transparent + s6-lotus-fg.webp 2560x600 transparent
   - ui/paper-grain.webp 512x512 tileable, ui/gold-foil.webp 1024x1024 tileable
   - audio/shehnai-loop.mp3 (≤1.2MB, 96kbps, 60-90 s seamless), audio/temple-bell.mp3 (≤60KB)
   Mobile: also a portrait crop for every opaque scene, *-m.avif 1080x1920.
2. Add scripts/optimize-art.mjs using sharp: input art-src/royal-temple/*.png, output AVIF (q 50) + WebP (q 72) at widths 640/1080/1600/2560 into public/templates/royal-temple/, print a size table, and fail if any file is over its ART_SPEC budget. Add "art:build" to package.json. art-src/ is git-ignored only if > 50MB; otherwise commit the sources.
3. Until real art arrives, generate clearly labelled grey placeholder PNGs with the correct sizes and transparency, so layout work can start.
4. Create src/lib/scenes.ts: a typed SceneConfig { id, layers: {src, srcMobile?, depth (-1..1), anchor, z, alt}[], pin: boolean, durationVh } and the royal-temple config using the slots above. Do not touch other templates yet.
Acceptance: npm run art:build works on placeholders and prints budgets; typecheck, lint, test, build green; no visual change to other templates.

## P2 — Cinematic engine (scroll "camera", parallax, perf guards)
Build src/components/cinematic/ for royal-temple only, wired through src/lib/scenes.ts:
- SceneStage.tsx: one Lenis instance (lerp 0.085, smoothWheel true, syncTouch false so mobile keeps native momentum) driving gsap.ticker; ScrollTrigger.scrollerProxy not needed, use lenis.on('scroll', ScrollTrigger.update). Replace ScrollStage only when templateId === 'royal-temple'.
- Scene.tsx: pinned section (pin: true, scrub: 0.6, end: `+=${durationVh}vh`), renders layers with next/image (sizes="100vw", priority only for scene 1, AVIF/WebP), absolutely positioned, each layer moved by translate3d(0, depth*progress*-120px, 0) and scale 1→1+|depth|*0.08. Only transform and opacity animate; will-change: transform set while the scene is active and removed after.
- Crossfade/dolly between scenes: outgoing scene scale 1→1.18 and opacity 1→0 over the last 25% of its pin; incoming starts at scale 1.06 opacity 0 → 1/1, ease "power2.inOut".
- Perf tiers in src/lib/perf.ts: tier "low" if navigator.hardwareConcurrency <= 4 OR deviceMemory <= 4 OR saveData OR prefers-reduced-motion → max 3 layers per scene, no particles, no blur filters, pins become simple fade-ups. Cap devicePixelRatio-based image width at 1080 on low tier.
- Pause all rAF/particles when document.hidden or scene off-screen (IntersectionObserver).
- No CSS filter: blur() on large layers anywhere; use pre-blurred images instead.
Acceptance: Chrome DevTools Performance with 4x CPU throttle on 390x844 shows no long tasks > 50 ms while scrolling scenes 1-3 and frames stay at ~60 fps (attach a screenshot of the trace summary to docs/perf/). Typecheck, lint, test, build green.

## P3 — Intro that beats the reel: "Darshan" opening
Replace EnvelopeIntro for royal-temple with src/components/cinematic/DarshanIntro.tsx (keep EnvelopeIntro for other templates). Sequence after the guest taps "Tap to receive the blessing" (the tap is required so audio can start):
0.00 s  screen is deep night #1a0f0a; a single diya (CSS radial glow + 3-frame flame flicker, 120 ms steps) at centre bottom; personalised line above it: "{guestName ? `${guestName} ji,` : 'Aap'} aapko saadar aamantran" (Tiro Devanagari Hindi) + English line "You are warmly invited" (Cormorant Garamond italic).
On tap: navigator.vibrate?.(18); temple-bell.mp3 plays once; shehnai-loop fades 0→0.55 volume over 2.5 s.
0.00–0.90 s  diya light blooms: radial gradient scales 0.2→3, opacity to 0, ease "expo.out".
0.30–1.80 s  s1-sky fades in 0→1 (power1.out); mist-back slides x -40px→0 and mist-front x 60px→0 (sine.out, 1.8 s).
0.60–2.20 s  temple rises: y 18%→0, scale 0.94→1, ease "expo.out" (matches the reel where the temple rises from the bottom first).
1.40–2.40 s  flag unfurls: scaleX 0→1 from its pole, then a continuous 3.2 s yoyo skewY ±4deg (sine.inOut).
1.60–2.60 s  torans drop from the top: y -110%→0 with a spring (Framer Motion type spring, stiffness 90, damping 14); each bell then swings rotate ±6deg → ±1.5deg decaying over 3 s (transform-origin top centre), staggered 0.12 s.
2.20–3.60 s  names: "{groom}" then script "weds" then "{bride}". Each letter animates from opacity 0, y 24px, rotate -8deg, filter none (no blur), to final with stagger 0.045 s and ease [0.22,1,0.36,1], duration 0.9 s. Then a gold-foil sweep runs once across the names (background-clip:text, gradient moves -100%→200% over 1.4 s).
3.40–4.00 s  date and the shloka line "॥ श्री गणेशाय नमः ॥" fade up 12px.
4.20 s  a small "Scroll to begin the journey" cue with a 1.6 s looping chevron.
Skip button top-right from 0.8 s; session flag so a repeat visit shows the end state instantly. prefers-reduced-motion → show end state with a 400 ms fade.
Read guestName from the URL (?to=Sharma%20Family), sanitise (max 40 chars, letters/spaces/devanagari only).
Acceptance: plays smoothly on 390x844 with 4x CPU throttle; total bytes before the first painted frame ≤ 900 KB (sky + temple + fonts + JS); LCP < 2.5 s on Lighthouse mobile "Slow 4G"; record a 10 s screen capture to docs/perf/intro.mp4. Typecheck, lint, test, build green.

## P4 — Typography, colour and gold system
Edit src/app/layout.tsx and src/lib/themes.ts (royal-temple only for now):
- Fonts via next/font/google, display: swap, subset latin + devanagari where available: "Cormorant Garamond" (400/500/600, headings & names), "Pinyon Script" (connectors like weds/and/&), "Marcellus SC" (tiny eyebrow labels, letter-spacing 0.28em), "Jost" (300/400 body UI), "Tiro Devanagari Hindi" (Hindi lines). Drop Cinzel and Great Vibes from royal-temple.
- Scale (clamp): names clamp(3.2rem, 9vw, 7.5rem) line-height 0.95, mixed case not all caps; section titles clamp(2rem, 5vw, 3.6rem) weight 500; body 1rem/1.65 Jost 300; eyebrow 0.72rem.
- Palette tokens: ivory #FBF6EC, parchment #F3E7D3, maroon ink #6E1F2A, deep maroon #4A1018, saffron #E0752D, antique gold #B8893B, highlight gold #F1D27A, leaf #3F5B3A. Body text is maroon ink, never pure black.
- Gold: create .foil (static gradient: #8C6A2E → #F1D27A → #B8893B → #FFF1C1 → #9C7531 at 0/30/55/70/100%) applied with background-clip:text, plus a ui/gold-foil.webp texture overlay at 25% via mix-blend-mode: overlay; a one-shot .foil-sweep animation (1.4 s, cubic-bezier(.22,1,.36,1)) triggered when a heading enters the viewport (once).
- Add ui/paper-grain.webp as a fixed 6% opacity overlay on ivory sections (pointer-events none).
- Ornament dividers: thin 1px gold rules with a small lotus/kalash glyph in the middle (SVG is fine for these small marks).
Acceptance: a /dev/type-specimen page (dev-only) showing every style; Hindi renders with Tiro, no font swap flash > 100 ms; contrast AA for body text; typecheck, lint, test, build green.

## P5 — Scroll story scenes 2-4: approach, invitation card, events
Using SceneStage + scenes.ts, build in order after the intro:
Scene 2 "Approach" (pin 180vh): camera dolly into the temple: s1 group scale 1→1.35 & y 0→-8%, then crossfade to s2-approach; the couple layer walks: y 6%→-4%, scale 1→0.86 (going away from camera), plus a 1.1 s loop of ±1.5px bob. Petal particles (existing tsparticles config, max 14, only tier "high").
Scene 3 "Invitation" (pin 160vh): s3-jharokha-frame starts at scale 3.2 (we are "inside" the arch) and scrubs to 1, revealing the ivory card; inside, in this order with 0.12 s stagger fade-up 16px: Ganesh line-art drawn via stroke-dashoffset (1.6 s), shloka line, "With the blessings of" + both sets of parents (data from the wedding record), names in Cormorant + Pinyon "and", date + venue line. Small trees/pavilion domes rise from the bottom edge (y 30%→0) as in the reel.
Scene 4 "Celebrations" (pin 120vh + normal flow): s4-garden-pavilion with peacocks sliding in from the sides (x ±18%→0, 1.2 s expo.out); then a parchment panel titled "The Celebrations" where each function card (data from events[]) rises from behind a garden wall: y 60px→0, opacity 0→1, stagger 0.1 s, scalloped arch card shape (CSS mask with an SVG scallop). Tap a card → it flips (rotateY 180°, 0.7 s, perspective 1200px) to show time, venue, dress-code colour swatches, "Directions" (mapLink) and the existing AddToCalendar buttons. Existing RSVP-per-function data must not change.
Keep all text from the WeddingData record; no hard-coded names.
Acceptance: mobile 390 portrait uses *-m.avif crops, nothing is cut off at 360x740; desktop 1280 looks composed (no empty bands); 60 fps with 4x throttle; Playwright screenshot tests in tests/visual/royal-temple.spec.ts at 390 and 1280 for each scene; typecheck, lint, test, build green.

## P6 — Scenes 5-8: couple, photos, RSVP, countdown, closing
Scene 5 "Mandap → Meet the couple": s5-mandap fades in with curtains parting (two drape layers x 0→±30%, 1.4 s power3.inOut), camera pushes through into ivory; title "Meet the Bride & Groom" (Cormorant 500, maroon) while a single-stroke cloud-arch line-art draws itself (stroke-dashoffset, 1.8 s) with a lotus at its top; inside: two arched portraits (couple's photos from the record, object-fit cover, Ken Burns scale 1.04→1 over 6 s), names, parents, short bio.
Scene 6 "Almost time to celebrate": up to 8 couple photos as polaroids that scatter on scroll from a stack to an arc (each: random rotate -14..14deg, x/y on an ellipse, scrub), then one hero photo expands into a full-width arched frame (clip-path inset scrubbed 20%→0). Tap a polaroid → existing lightbox.
Scene 7 "Looking forward to see you": restyle RsvpForm and the map into an ornate parchment card (gold double border, scalloped top) — keep RsvpForm logic and props unchanged; segmented pill controls instead of default selects; big primary CTA "Confirm with joy" in deep maroon with foil text; success state = marigold burst (≤24 particles, 1.2 s) + "We can't wait to see you, {guestName}". Things-to-know as 4 icon tiles, not accordions.
Scene 8 "The countdown begins": flowering vines grow in from both sides (clip-path scrub), flip-digit countdown (each digit a 2-half card, 0.6 s rotateX flip), then the closing s6 lotus pond: elephant layer with a 4 s breathing loop (scale 1→1.008) and trunk layer rotate ±2deg; lotus-fg drifts x ±6px; a slow water shimmer made from a tiled caustics webp moving background-position (no canvas). Footer line in Hindi + English: "Aapke aane se shaadi ki raunak badhegi" / "Your presence will make our celebration complete".
Shagun and the guest photo wall stay available but move to a tasteful "Blessings" chapter after the countdown with the same parchment styling.
Acceptance: Playwright visual tests updated; no layout shift (CLS < 0.05); 60 fps with 4x throttle; total page weight on mobile ≤ 4.5 MB with images lazy-loaded per scene; typecheck, lint, test, build green.

## P7 — Beat-the-market personal touches + mobile polish
1. Per-guest links: in the dashboard, a "Guests" tab where the couple adds names (+ optional phone) and ticks which functions each guest is invited to; each gets /w/{slug}?g={shortId}. The invite greets them by name on the intro, shows only their functions, and pre-fills RSVP. Fallback ?to= still works. Add a migration 005_guests.sql + local JSON store support.
2. WhatsApp share: "Share on WhatsApp" builds a per-guest message in Hindi/English; dynamic OG image (src/app/w/[slug]/opengraph-image.tsx) that composites the painted temple art + couple names in Cormorant + date (1200x630, ≤300 KB).
3. Language toggle EN / हिंदी for all fixed copy (src/lib/i18n.ts), persisted in localStorage.
4. Day-of mode: on any event day the top shows "Happening today: Sangeet, 7 PM" with a Directions button; after the wedding date the page switches to a "Thank you" chapter with the approved guest photo wall first.
5. Mobile polish: safe-area insets, 44px tap targets, bottom sticky mini-bar (Music · RSVP · Directions) that hides on scroll down and shows on scroll up; audio pauses when tab hidden and resumes on return; haptic tick on RSVP submit.
Acceptance: tests for guest scoping and the i18n fallback; typecheck, lint, test, build green; 60 fps on mid-range Android profile.

## P8 — Perf + QA gate, then templatise
1. Add a QA script scripts/qa-invite.mjs (Playwright + Lighthouse CI): for /demo/royal-temple at 390x844 and 1280x800 capture each scene, run Lighthouse mobile (Slow 4G, 4x CPU) and fail if Performance < 85, LCP > 2.5 s, CLS > 0.05, TBT > 200 ms. Save report to docs/perf/.
2. Extract everything royal-temple-specific into a TemplateScenes contract in src/lib/scenes.ts so a new template = a scenes config + an asset folder + theme tokens. No per-template React except optional custom Scene overrides.
3. Port peacock-garden and rajasthani-palace next, only when their ART_SPEC assets exist. Until a template has passed scripts/qa-invite.mjs, hide it from /templates and the editor (flag "ready": false in themes.ts). Never show SVG-only templates to customers again.
Acceptance: QA script green for royal-temple; README "Adding a template" section; typecheck, lint, test, build green.
