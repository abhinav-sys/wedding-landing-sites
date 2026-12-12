# Kalash — NEW ART ASSET LIST (original art only)

**Legal:** every asset is original or generated for Kalash. Never copy, trace, recolour or reference-image competitor art (missingpieceinvites.com etc.). Use the same painterly language as the existing royal-temple art: soft gouache / matte digital-painting look, warm saffron–rose–gold light, gentle film grain, no text, no logos, no real people or recognisable faces (couples are drawn from behind or as stylised figures). Record source, tool, prompt, date and licence for each file in `public/templates/<id>/ASSETS.md`. Generate at 2x the listed size, then run `npm run art:build` to produce AVIF/WebP + `-m` mobile variants. Transparent PNGs (alpha) where noted; export AVIF with alpha.

Budget reminder: whole royal-temple journey ≤ 2.5 MB, first load ≤ 1.2 MB → each full-bleed scene ≤ 90 KB AVIF mobile (1080w), ≤ 180 KB desktop (2560w); sprites ≤ 12 KB each; every file that ships must be referenced.

## §A — royal-temple v2 (track 01)
| id | file | size (px, 1x) | alpha | description / generation prompt | fallback until it exists |
|---|---|---|---|---|---|
| A1 garland-left | `layers/garland-left.avif` | 160x900 (mobile 110x620) | yes | A vertical hanging strand of orange marigold and pale pink rose flowers on a thread, with a polished brass temple bell at ~28% height and small crimson tassels at the bottom; viewed straight on, soft rim light from the right, gouache style, isolated on transparent background | `repeating-radial-gradient` marigold dots strand + CSS bell shape |
| A2 garland-right | `layers/garland-right.avif` | mirror of A1 but different flower order (not an exact flip) | yes | same as A1, slightly shorter, bell at ~34% | same |
| A3 seam-mist-1 | `layers/seam-mist-1.avif` | 1440x360 (m: 780x240) | yes | Horizontal band of soft warm cream-peach mist with faint gold dust specks, fading to transparent at top and bottom, seamless horizontally | CSS `linear-gradient` cream→transparent |
| A4 seam-mist-2 | `layers/seam-mist-2.avif` | 1440x360 | yes | Different cloud shape, slightly pinker, with 3 tiny distant temple-spire silhouettes at ~15% opacity | same |
| A5 seam-marigold-strip | `layers/seam-marigold-strip.avif` | 1440x220 (m: 780x150) | yes | Horizontal toran: a garland of marigold, mango leaves and small brass bells hanging in 5 gentle scallops, top edge flat, transparent background | CSS scallop + radial dots |
| A6 diya-sprites | `layers/diya-sprites.avif` (sheet 4x1) | 4 × 64x72 | yes | Four small lit clay diyas floating, each with a different flame size and warm halo, top-down 3/4 view, glow baked in as a soft radial gradient | CSS radial-gradient circles |
| A7 petal-sprites | `layers/petal-sprites.avif` (sheet 6x1) | 6 × 40x40 | yes | Six drifting petals: 3 marigold, 2 rose, 1 jasmine, slight rotation variety | CSS rounded shapes |
| A8 frame-corners | `layers/frame-corners.avif` | 2 × 120x120 | yes | Ornate gold-leaf filigree corner (floral + paisley), antique gold with light highlights, for photo/arch frames; mirrored in code | SVG filigree path (provided in spec: simple double-line corner) |
| A9 event-bands (optional P2) | `layers/event-{haldi,mehendi,sangeet,reception}.avif` | 780x240 (m) / 1200x360 | no | Four horizontal illustrated header bands for event cards in the same style as `mandap` art: haldi = golden yellow courtyard with brass thali & marigold; mehendi = green garden pavilion with henna cones; sangeet = peacock terrace with string lights and dholak; reception = evening grand ballroom with chandeliers; no people | accent gradient only (Figma look) |
| A10 monogram-flourish | SVG | 120x40 | yes | Two mirrored gold vine flourishes flanking the monogram ❖ | inline SVG |
| A11 family-silhouettes | SVG | 96x96 | no | Neutral arched-portrait placeholders (a man in sherwani outline, a woman in saree outline), line art | inline SVG |
| A12 icons (travel/things/dress) | SVG set | 24/40px | — | Original line icons: airport, train, car, hotel, parking, weather-sun, hashtag, saree, kurta, sherwani, lehenga, heart-lock; 1.5px stroke, round caps, `currentColor` | `lucide-react` equivalents |
| A13 phone-poster stills | `public/marketing/royal-temple-{1..4}.avif` | 780x1688 | no | Four key frames of the finished invite (loader, hero, blessing, events) captured from the production build with demo names; used on the marketing site | — (track 05 can capture them itself from qa-shots) |

## §B — new templates (track 03)
Shared rules: each template needs per-scene art at 2560w and 1080w mobile (`-m`), plus the sprite set (3 ambient sprites), 5 event-frame illustrations, 2 seam bands, 1 seamless texture (512x512), 1 footer scene. Mobile first. No text in art.
### §B1 — rajasthani-palace "Haveli at Dusk"
| id | file | size | description / prompt |
|---|---|---|---|
| B1.1 sky | `scenes/s1-sky(-m).avif` | 2560x1440 / 1080x1920 | Deep teal-to-amber dusk sky, thin violet clouds, first stars, a crescent moon; calm, slightly hazy; no buildings |
| B1.2 haveli | `layers/haveli.avif` | 1600x1100 (m 900x1000) alpha | A Rajasthani haveli facade seen straight on at dusk: sandstone and terracotta, jharokha balconies with latticed jaali windows glowing amber, small domed chhatris on the roof, string lights; transparent top (sky shows) |
| B1.3 courtyard | `scenes/s2-courtyard(-m).avif` | 2560x1440 / 1080x1920 | Inner haveli courtyard at dusk: arched colonnade, a marble fountain, rows of lit diyas along a path, marigold garlands on pillars, warm light; empty of people |
| B1.4 lanterns | `layers/lantern-sprites.avif` (3 sprites) | 3 × 56x80 alpha | Three paper-and-brass lanterns glowing orange/pink, slightly different shapes |
| B1.5 event frames ×5 | `layers/frame-{haldi,mehendi,sangeet,pheras,reception}.avif` | 640x800 alpha-edged oval | Each an illustrated vignette inside an ornate oval gold-leaf frame: haldi (courtyard with yellow cloth and brass bowls), mehendi (women's hands being decorated, no faces), sangeet (musicians' dholak and string lights silhouettes), pheras (sacred fire mandap with flower canopy, couple from behind), reception (grand hall with chandeliers, couple from behind) |
| B1.6 jaali texture | `layers/jaali.avif` | 512x512 tileable | Delicate carved sandstone jaali pattern, low contrast (cream on cream), seamless |
| B1.7 seams ×2 | `layers/seam-{1,2}.avif` | 1440x300 alpha | Torn-paper-edge and cloud/mist transitions in terracotta and teal tones |
| B1.8 footer | `scenes/s9-footer-haveli(-m).avif` | 2560x900 / 1080x900 | The haveli lit up at night, reflected in a still pool, fireworks tiny and distant |
### §B2 — kerala-temple "Gopuram Festival"
| id | file | size | description / prompt |
|---|---|---|---|
| B2.1 sky | `scenes/s1-sky(-m).avif` | as above | Warm early-evening sky with coconut-palm silhouettes on the horizon, saffron-to-green gradient, soft clouds |
| B2.2 gopuram | `layers/gopuram.avif` | 1200x1100 alpha | A multi-tiered South Indian temple gopuram, richly ornamented in pastel pink/turquoise/yellow stucco figures (abstract, no deity faces), kalasha finials, strings of marigold; straight-on |
| B2.3 courtyard | `scenes/s2-courtyard(-m).avif` | as above | Temple courtyard with a brass oil-lamp pillar (deepastambham) lit, banana-leaf plantain stems at the gate, kolam rangoli on stone floor, warm lamp light |
| B2.4 nilavilakku sprites | `layers/lamp-sprites.avif` (3) | 3 × 56x96 alpha | Traditional brass standing lamps (nilavilakku) with lit wicks, three variants |
| B2.5 event frames ×5 | as B1.5 | 640x800 | Same five ceremonies adapted to a Kerala setting (kasavu-bordered cloth, plantain leaf, nadaswaram musicians' silhouettes, mandapam with flower garlands) |
| B2.6 kasavu border | `layers/kasavu-border.avif` | 1440x48 tileable alpha | A gold-on-ivory kasavu saree border stripe pattern, seamless horizontally; used as section divider |
| B2.7 texture | `layers/ivory-weave.avif` | 512x512 tileable | Subtle ivory handloom weave |
| B2.8 seams + footer | like B1.7/B1.8 | | Backwater-at-dusk footer with a decorated houseboat silhouette and lamps |
### §B3 — token-only skins (no new art) — peacock-garden, minimal-floral, anand-karaj, lotus-pond, mughal-marble
Only CSS/SVG: palette, divider ornament, frame shape, ambient kind (SVG dots). Future art (P2): one hero + one footer each, same size rules.

## §C — shared / marketing / audio
| id | file | description |
|---|---|---|
| C1 og-fonts | `public/fonts/CormorantGaramond-SemiBold-subset.ttf` + `TiroDevanagariHindi-Regular-subset.ttf` | Subsetted (Latin + Devanagari digits/punct) for `next/og`, ≤ 100 KB each; licence OFL (record it) |
| C2 kalash-mark | SVG | The Kalash logomark (existing motif) as a clean vector for OG cards and favicons |
| C3 audio | `public/templates/<id>/audio/*.mp3` | Royalty-free or generated instrumentals (shehnai/flute/sitar, 60–90 s seamless loops, ≤ 600 KB at 96 kbps mono/joint). Keep a licence line per track in `docs/music-library.md`. **Do not use film songs or any copyrighted recordings.** |
| C4 hero-video (optional) | `public/marketing/hero-loop.webm` | 6 s muted vertical loop of the royal-temple invite scrolling (screen capture of the finished build), ≤ 400 KB |

## How to produce
1. Generate with the image tool of your choice using the prompts above (prepend: "original illustration, matte gouache digital painting, warm Indian wedding palette, no text, no watermark, no real people").
2. Place sources in `art-src/<template>/` (git-ignored if > 5 MB; keep prompts in `ASSETS.md`).
3. `npm run art:build` (royal-temple) / `node scripts/optimize-art.mjs --template <id>` (new templates, added by track 03).
4. Check the file's bytes against the budget; reject anything over budget and regenerate smaller/simpler.

## §C — Round 2 art for the 14-template set (original/generated only; SVG first)
Per new or upgraded template: hero scene (mobile 780x1688 + desktop 2880x1620), 3 seam strips (1440x160 SVG), event frame (SVG), ambient sprite (SVG, ≤4 KB), poster card (600x1067).
- rajasthani-palace: haveli façade at dusk, jharokha frame, hanging lanterns.
- kerala-temple: tiered temple roof silhouette, kasavu gold border strip, nilavilakku lamp sprite.
- south-indian-mandap: mandap with banana-leaf pillars, thoranam mango-leaf garland, kolam corner.
- punjabi-phulkari: phulkari repeat tile (SVG pattern), dhol icon, kalire sprite.
- anand-karaj: white domes + saffron canopy; no religious symbols used as decoration.
- bengali-alpana: alpana mandala (SVG stroke), shola topor illustration, conch sprite.
- mughal-marble: marble dome + cypress pair, charbagh channel, pietra-dura floral border.
- lotus-pond / peacock-garden: reuse current art; add desktop variants + feather/lotus sprites.
- minimal-floral: hairline arch + single-stem florals (SVG only).
- beach-destination: sunset sea with wave layers (SVG), palm silhouette, shell sprite.
- night-sangeet: fairy-light string (SVG), dholki, mehndi vine border.
- modern-monochrome: none (type only).

