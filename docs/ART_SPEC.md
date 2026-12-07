# Royal Temple art spec

Asset slots for the `royal-temple` flagship template. Sources live in `art-src/royal-temple/`; built outputs land in `public/templates/royal-temple/`. Run `npm run art:build` to regenerate and enforce budgets.

Real shipped painted art: the canonical per-file build rubric (slot list, widths, depth notes, and special rendering rules) lives in `public/templates/royal-temple/ASSETS.md`.
This document describes the intended asset slots and their size budgets enforced by `npm run art:build`.

| Slot | Path | Size (px) | Format | Transparency | Max KB | Source / licence |
|------|------|-----------|--------|--------------|--------|------------------|
| s1-sky | `scenes/s1-sky.avif` | 2560×1440 | AVIF | opaque | 180 | Painted art (Kalash art pipeline) — dawn sky, soft clouds |
| s1-sky-m | `scenes/s1-sky-m.avif` | 1080×1920 | AVIF | opaque | 180 | Painted art (Kalash art pipeline) — mobile portrait crop |
| s1-mist-back | `layers/s1-mist-back.webp` | 2560×900 | WebP | transparent | 90 | Painted art (Kalash art pipeline) — back mist |
| s1-mist-front | `layers/s1-mist-front.webp` | 2560×900 | WebP | transparent | 90 | Painted art (Kalash art pipeline) — front mist |
| s1-temple | `layers/s1-temple.webp` | 1600×1100 | WebP | transparent | 220 | Painted art (Kalash art pipeline) — Nagara-style shikhara temple |
| s1-flag | `layers/s1-flag.webp` | 200×160 | WebP | transparent | 40 | Painted art (Kalash art pipeline) — saffron flag (separate layer) |
| s1-toran-left | `layers/s1-toran-left.webp` | 700×1100 | WebP | transparent | 120 | Painted art (Kalash art pipeline) — marigold + jasmine garland, brass bells |
| s1-toran-right | `layers/s1-toran-right.webp` | 700×1100 | WebP | transparent | 120 | Painted art (Kalash art pipeline) — marigold + jasmine garland, brass bells |
| s1-bell | `layers/s1-bell.webp` | 120×260 | WebP | transparent | 30 | Painted art (Kalash art pipeline) — swingable bell |
| s1-corner-floral-left | `layers/s1-corner-floral-left.webp` | 600×600 | WebP | transparent | 80 | Painted art (Kalash art pipeline) — corner floral |
| s1-corner-floral-right | `layers/s1-corner-floral-right.webp` | 600×600 | WebP | transparent | 80 | Painted art (Kalash art pipeline) — corner floral |
| s2-approach | `scenes/s2-approach.avif` | 2560×1440 | AVIF | opaque | 220 | Painted art (Kalash art pipeline) — temple courtyard, white path, flower urns |
| s2-approach-m | `scenes/s2-approach-m.avif` | 1080×1920 | AVIF | opaque | 220 | Painted art (Kalash art pipeline) — mobile portrait crop |
| s2-couple | `layers/s2-couple.webp` | 700×1000 | WebP | transparent | 150 | Painted art (Kalash art pipeline) — bride red lehenga, groom ivory sherwani, from behind |
| s3-jharokha-frame | `layers/s3-jharokha-frame.webp` | 2560×1440 | WebP | transparent | 280 | Painted art (Kalash art pipeline) — carved ivory/gold scalloped arch, centre cut out |
| s3-ganesh-lineart | `layers/s3-ganesh-lineart.svg` | vector | SVG | transparent | 40 | Painted art (Kalash art pipeline) — single-colour line art |
| s4-garden-pavilion | `scenes/s4-garden-pavilion.avif` | 2560×1440 | AVIF | opaque | 220 | Painted art (Kalash art pipeline) — garden pavilion |
| s4-garden-pavilion-m | `scenes/s4-garden-pavilion-m.avif` | 1080×1920 | AVIF | opaque | 220 | Painted art (Kalash art pipeline) — mobile portrait crop |
| s4-peacock-left | `layers/s4-peacock-left.webp` | 800×1000 | WebP | transparent | 120 | Painted art (Kalash art pipeline) — peacock left |
| s4-peacock-right | `layers/s4-peacock-right.webp` | 800×1000 | WebP | transparent | 120 | Painted art (Kalash art pipeline) — peacock right |
| s5-mandap | `layers/s5-mandap.webp` | 1800×1400 | WebP | transparent | 240 | Painted art (Kalash art pipeline) — floral mandap, red/gold drapes |
| s6-lotus-pond | `scenes/s6-lotus-pond.avif` | 2560×1440 | AVIF | opaque | 220 | Painted art (Kalash art pipeline) — lotus pond |
| s6-lotus-pond-m | `scenes/s6-lotus-pond-m.avif` | 1080×1920 | AVIF | opaque | 220 | Painted art (Kalash art pipeline) — mobile portrait crop |
| s6-elephant | `layers/s6-elephant.webp` | 1400×1200 | WebP | transparent | 200 | Painted art (Kalash art pipeline) — elephant |
| s6-lotus-fg | `layers/s6-lotus-fg.webp` | 2560×600 | WebP | transparent | 120 | Painted art (Kalash art pipeline) — foreground lotuses |
| paper-grain | `ui/paper-grain.webp` | 512×512 | WebP | opaque tile | 60 | Painted art (Kalash art pipeline) — tileable paper grain |
| gold-foil | `ui/gold-foil.webp` | 1024×1024 | WebP | opaque tile | 120 | Painted art (Kalash art pipeline) — tileable gold foil |
| shehnai-loop | `audio/shehnai-loop.mp3` | 60–90 s | MP3 96 kbps | n/a | 1229 (1.2 MB) | Painted art (Kalash art pipeline) — seamless shehnai loop |
| temple-bell | `audio/temple-bell.mp3` | short hit | MP3 | n/a | 60 | Painted art (Kalash art pipeline) — temple bell |

## Pipeline notes

- Raster inputs: `art-src/royal-temple/<slot>.png` (exact pixel size above).
- `art:build` emits AVIF (q 50) and WebP (q 72) width variants at 640 / 1080 / 1600 / 2560 (clamped to source width), plus the canonical file named in this table.
- Fail the build if any canonical file exceeds its Max KB.
- `art-src/` is committed while under 50 MB; gitignore only if sources grow larger.
