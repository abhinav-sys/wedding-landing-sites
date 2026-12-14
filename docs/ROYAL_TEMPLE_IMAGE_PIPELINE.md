# Royal Temple — image pipeline

How the royal-temple template's photography gets made and shipped: the AI-generated couple photos (demo gallery, hero, scene medallions) and the separately-built cinematic scene art. Two different pipelines; don't conflate them.

## 1. AI-generated couple photography (Google Flow)

Used for photoreal images that need to look like one consistent couple: the demo gallery (`gallery-*.webp`, `hero-couple.webp`), and one-off placements like the celebrations/garden-pavilion medallion.

**Tool:** Google Flow, Nano Banana 3 model, driven through the browser pane (`mcp__Claude_Browser__*`) — there's no API integration for this, it's a manual generate-and-download loop.

**Consistency technique:** Flow's reference-image ("ingredient") feature — feed it a previously-generated shot of the couple as a reference so new generations keep the same two faces. Commit `03e744d` ("replace illustrated demo gallery with AI-generated couple photography") describes this as "a consistent reference couple across all shots." Practically: generate one strong hero/establishing shot first, then use it (or the best shot so far) as the reference input for every subsequent prompt in the same set, rather than prompting from scratch each time.

**What is NOT captured anywhere in the repo:** the literal prompt text used for each shot. Flow sessions aren't logged to the codebase, and no prompt transcript was saved. If you need to regenerate or extend this set, you are re-deriving prompts from the existing output (style, framing, wardrobe) and the scene's content need, not reading them back from a file.

**Output handling once an image is downloaded from Flow:**
1. Save the raw Flow output outside the repo first (anywhere temporary) — never commit a raw, unoptimized export.
2. Convert/compress to WebP. The committed demo images are plain WebP (not the scene pipeline's avif+webp pair) — e.g. `gallery-couple-1.webp` and `hero-couple.webp` are both 1200×1600 (3:4 portrait), 220–370 KB. Use `sharp` (already a project dependency) to resize/compress; there's no checked-in script for this specific step — it was done ad hoc. A minimal equivalent:
   ```js
   const sharp = require("sharp");
   sharp(inputPath)
     .resize(1200, 1600, { fit: "cover" })
     .webp({ quality: 82 })
     .toFile(outputPath);
   ```
   Tune quality/dimensions to land in the same few-hundred-KB range as the existing set — this is demo/placeholder content, not hero marketing art, so it doesn't need the scene pipeline's AVIF-first treatment.
3. Place the file under `public/templates/royal-temple/demo/`.
4. Wire it into `src/lib/demo-data.ts` (`DEMO_COUPLE.heroPhotoUrl`, `.gallery[]`, etc.) or into whichever section component needs it directly (e.g. the celebrations-scene medallion lives in `src/components/cinematic/CelebrationsScene.tsx`).

**Naming convention here:** descriptive kebab-case, no width suffix — `gallery-<subject>.webp`, `hero-couple.webp`. This is deliberately different from the scene pipeline below; these images are served at one fixed size, not responsively, so there's nothing to suffix.

## 2. Cinematic scene art (`scripts/optimize-art.mjs`)

Used for the full-bleed scroll-scene backgrounds (`s1-sky`, `s2-approach`, `s4-garden-pavilion`, `s6-lotus-pond`, …) and their decorative layers (toran, peacocks, mandap cutouts, etc.) under `public/templates/royal-temple/{scenes,layers,ui,audio}/`.

This pipeline **is** checked in and scripted — it's not Flow-specific, it just resizes/recompresses whatever source art exists at `art-src/royal-temple/<id>.*` into the responsive, format-matched outputs the app actually serves:
- AVIF primary, WebP fallback, at a fixed `SLOTS` table of widths (640 / 1080 / 1600 / 2560) per asset id.
- Quality: AVIF q50, WebP q72 (see `AVIF_QUALITY` / `WEBP_QUALITY` constants in the script).
- A `-m` suffix marks the mobile/portrait crop of a scene (e.g. `s1-sky-m`); a trailing `-Nw` suffix marks the pixel width of that specific export (e.g. `s1-sky-m-1080w.avif`, `s1-sky-2560w.avif`). The bare id with no width suffix (`s1-sky.avif`) is the largest/master export.
- Run with `node scripts/optimize-art.mjs` (add `--placeholders` to force-regenerate grey placeholder stand-ins, `--mobile-hero` for the mobile-hero variant pass). It also enforces the `maxKb` budget per slot and fails the build step if an asset overshoots.

## Folder structure (royal-temple)

```
public/templates/royal-temple/
  demo/     AI-generated (Flow) couple photography — fixed-size WebP, descriptive names
  scenes/   Full-bleed scroll-scene backgrounds — AVIF+WebP, responsive width suffixes
  layers/   Decorative cutout layers composited over scenes — mostly transparent WebP/SVG
  ui/       Small reusable UI textures (paper grain, gold foil, etc.)
  events/   Static per-event-type art (haldi/mehendi/sangeet/pheras/reception) used by EventsSection
  audio/    Scene/UI audio cues (envelope open, temple bell, shehnai loop, …)
```

## When adding a new Flow-generated photo (e.g. the still-pending garden-pavilion courtyard shot)

1. Generate in Flow using the existing best couple shot as the reference ingredient, prompted for the specific placement (framing, setting, wardrobe) rather than reused from an unrelated scene.
2. Compress to WebP per the step above, name it descriptively (`gallery-<placement>.webp` or similar — avoid reusing an existing file's name), and drop it in `public/templates/royal-temple/demo/`.
3. Point the consuming component at the new file (for the garden-pavilion medallion specifically: `src/components/cinematic/CelebrationsScene.tsx`, which currently reuses `gallery-couple-3.webp`).
4. Don't run it through `scripts/optimize-art.mjs` — that pipeline expects a source file in `art-src/royal-temple/` and a matching `SLOTS` entry; it's for the scene-background pipeline, not one-off photos.
