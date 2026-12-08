# Visual track report (Round 1)

**Branch:** `track/visual`  
**Worktree:** `C:\Users\Aspire7\Desktop\kalash-wt-visual`  
**Base:** foundation merge `991045f`  
**Date:** 2026-12-08  
**Port:** `KALASH_PORT=3001`

## What landed

- Continuity: removed exit fades / exit zoom from cinematic scenes; cream/peach scene backgrounds; shortened pin lengths; title offset `max(96px, 14svh)`; Celebrations title on cream scrim.
- Royal-temple v2 template rebuild (no longer GenericTemplate): M00 `Loader`, `HeroChrome` + music via `useMusic`, sections Story→Footer, `Seam`, CSS tokens skin `src/styles/royal-temple.css`.
- Demo chrome: sticky 96px header removed; `DemoChrome` bottom pill + “All templates” chip.
- Effects: `AmbientRise`, `useReveal`; CSS/SVG fallbacks for missing §A art (garlands, seam mist, diya/petal sprites).
- Weight: `LazySceneGate` (scenes 2+), deferred approach s2 plate, lazy image attrs, drop heavy design-pack JPGs from public (use AVIF plates).
- Tests: `tests/visual/royal-temple.spec.ts` + `royal-temple-continuity.spec.ts`.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS (38) |
| `npm run build` | PASS |
| `qa:shots` (`gaps`) | **PASS** `gaps: []` (29 mobile / 26 desktop frames) |
| `qa:weight` | **FAIL** budgets (see below); **hydrationErrors: []** |
| Hindi / contrast / CLS automation | Partial — continuity luminance test added; full contrast canvas check deferred Round 2 |

### Weight (390×844 cold, `:3001`)

| | First load | Journey | Requests (first) | Hydration |
|---|---|---|---|---|
| Foundation after | 2.74 MB / 74 req | 4.1 MB | 74 | none |
| Visual Round 1 | **2.26 MB** / 68 req | **3.67 MB** / 90 req | 68 | **none** |
| Budget | ≤ 1.2 MB | ≤ 2.5 MB | ≤ 60 | [] |

**Per-type (first load):** Document 0.01 · Font 0.26 · CSS 0.02 · Script 0.45 · Image **1.49** · Fetch 0.03  

Improved vs foundation (~−0.5 MB first / −0.4 MB journey) but still over absolute budgets. Remaining mass is approach dawn layers + JS chunks.

### Screenshots

Contact sheets (eye-reviewed; no mostly-dark frames; early m-000… are loader/idle):

- `qa-out/visual/sheet-m.jpg`
- `qa-out/visual/sheet-d.jpg`
- `qa-out/visual/report.json` → `gaps: []`

Named frames:

- `qa-out/visual/M00-390.png` (loader)
- `qa-out/visual/M04-390.png` (events)
- `qa-out/visual/M09-390.png` (RSVP)
- `qa-out/visual/M00-1440.png`

Borderline sheet frames: early mobile frames while loader/Skip settles (m-000–m-002) — expected, not dark gaps.

### M00–M05 vs Figma PNGs

| Frame | Notes |
|---|---|
| M00 | Matches structure (night, kalash, diya, progress, CTA); guest copy uses `आपको सादर आमंत्रण` |
| M01–M02 | Approach + Invitation cinematic backbone; glass header + CSS garland fallbacks |
| M03–M05 | New sections; spacing/type follow tokens; not pixel-locked to every Figma measure |
| M06–M12 | Built from written spec; lightbox is lightweight custom (not yet-another-react-lightbox) |

## Open issues (Round 2)

1. **Weight budgets** still FAIL (2.26 / 3.67) — need further art cull / AVIF-only first paint / code-split.
2. Full M00–M12 screenshot matrix at 390 + 1440 not fully named (M01–M03, M05–M08, M10–M12 pending).
3. Automated contrast sampling + CLS PerformanceObserver not fully wired in Playwright.
4. Missing painted §A assets (garland AVIF, seam mist, sprite sheets) — CSS fallbacks in use.
5. Celebrations flip-card panel removed (EventsSection replaces); visual baselines for scenes need refresh when CI runs Playwright screenshots.
6. `useRsvp` function guest steppers share global `fields.guests` (hook limitation) — track 02 change-request if needed.

## Ownership

`git diff --stat 991045f..HEAD` limited to ownership paths (royal-temple template/CSS, cinematic, effects, demo chrome, scenes, public royal-temple art, visual tests, this report). No payments / `.env*` edits.

## Stop

Round 1 complete — awaiting user OK before Round 2. No merge, no push.
