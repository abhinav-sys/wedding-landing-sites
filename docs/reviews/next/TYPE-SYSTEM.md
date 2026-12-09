# Royal Temple — Layout, Typography & Spacing System (`rt-system.css`)

Scope: `[data-template="royal-temple"]` only (`src/templates/royal-temple/rt-system.css`). All tokens resolve to exact pixel values per breakpoint (no CSS `clamp()`) so automated layout and type audits stay deterministic.

## 1. Breakpoints & Container Grid

| Token | Mobile (`<= 767px`) | Tablet (`768px–1279px`) | Desktop (`>= 1280px`) |
| --- | --- | --- | --- |
| `--rt-gutter` | `20px` | `32px` | `48px` |
| `--rt-container-max` | `100%` | `720px` | `1200px` |
| `--rt-narrow-max` | `100%` | `640px` | `720px` |
| `--rt-measure` | `100%` | `56ch` | `60ch` |

- `.rt-container` & `.rt-container--narrow` always enforce equal `margin-inline: auto` and `padding-inline: var(--rt-gutter)`.
- Fixed overlays share exact container widths: 28 px `DemoChrome` + 48 px centered glass `HeroChrome` (`top: 28px`, total top chrome `76px`), giving `--rt-top-safe: calc(max(112px, 13svh) + env(safe-area-inset-top, 0px))` (>= 36 px breathing room below header).

## 2. Type Scale & Dual-Script Font Stacks

| Role | Class | Mobile | Tablet | Desktop | Line-Height | Tracking / Case |
| --- | --- | --- | --- | --- | --- | --- |
| Display names | `.rt-display` | `56px` | `80px` | `104px` | `0.95` | `-0.01em` |
| Section title | `.rt-h2` | `36px` | `48px` | `64px` | `1.10` | `-0.01em` |
| Card / sub-title | `.rt-h3` | `28px` | `32px` | `36px` | `1.15` | `0` |
| Subtitle / italic lead | `.rt-lead` | `20px` | `22px` | `24px` | `1.35` | `0` (`italic`) |
| Body copy | `.rt-body` | `16px` | `17px` | `18px` | `1.55` (HI `1.70`) | `0` |
| Eyebrow / Label | `.rt-eyebrow`, `.rt-label` | `13px` | `14px` | `14px` | `1.30` | `0.16em` uppercase |
| Caption | `.rt-caption` | `13px` | `14px` | `14px` | `1.40` | `0` |
| Hindi accent | `.rt-hindi` | `13px` | `14px` | `14px` | `1.50` | `0` |

Dual-script stack order:
- Headings / Display / Lead / Hindi accent: `var(--font-cormorant), var(--font-tiro), serif` (Latin renders Cormorant Garamond, Devanagari falls back glyph-by-glyph to Tiro Devanagari Hindi without `:lang(hi)` override).
- Body / UI / Eyebrow / Caption: `var(--font-jost), var(--font-tiro), system-ui, sans-serif`.

## 3. Spacing Scale & Section Rhythm

Base 8-pt scale (`--rt-s1`..`--rt-s10`): `4, 8, 12, 16, 24, 32, 48, 64, 96, 128` px.

| Semantic Token | Mobile | Tablet | Desktop |
| --- | --- | --- | --- |
| `--rt-sec-py` | `64px` | `96px` | `128px` |
| `--rt-gap-eye` (eyebrow -> H2) | `12px` | `12px` | `16px` |
| `--rt-gap-sub` (H2 -> subtitle) | `12px` | `16px` | `16px` |
| `--rt-gap-head` (header block -> content) | `32px` | `40px` | `56px` |
| `--rt-card-gap` | `16px` | `24px` | `32px` |
| `--rt-card-pad` | `20px` | `24px` | `32px` |

## 4. Refactored Sections & Protected Scene Coordinates

All 10 lower sections (`Story`, `Events`, `Countdown`, `Gallery`, `Family`, `Dress`, `RSVP`, `Shagun`, `Venue`, `Footer`) and all 5 scenes (`approach`, `invitation`, `celebrations`, `mandap`, `lotus-pond`) consume `--rt-*` tokens via `.rt-sec`, `.rt-head`, `.rt-card`, `.rt-pill-primary`, and `data-protected-rects` from `src/lib/scenes.ts`.

### Specimen Renders (`EventsSection` across `390px`, `768px`, `1440px`)

![Events section 390px](./TYPE-SYSTEM-390.png)

![Events section 768px](./TYPE-SYSTEM-768.png)

![Events section 1440px](./TYPE-SYSTEM-1440.png)
