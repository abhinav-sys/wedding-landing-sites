---
name: kalash-design
description: >-
  Kalash dual design systems (Product SaaS shell vs wedding-invite templates),
  exact fonts/colors/type/spacing, UX floors, and anti-AI-slop rules. Use for ANY
  UI/UX, invite polish, marketing, dashboard, or new template visual work.
---

# Kalash Design System (source of truth)

Two worlds. **Never mix fonts or textures across them.**

## A. Product shell (marketing, login, dashboard, policies)

Files: `src/styles/product.css`, `src/components/ui/*`, root `layout` fonts.

| Token | Hex / value |
| --- | --- |
| bg | `#FBF8F3` |
| surface | `#FFFFFF` |
| surface-subtle | `#F4EFE6` |
| ink | `#1C1917` |
| muted | `#57534E` |
| accent (maroon) | `#7A1F2B` · hover `#631822` |
| gold (restrained) | `#C99A3B` |
| success/warn/danger | `#15803D` / `#B45309` / `#B91C1C` |

**Fonts:** Inter (UI/body) · Fraunces (marketing heroes/section titles only).  
**Type:** 12/14/16/20/24/32/48/64. **Space:** 8-pt. **Radius:** 10/16/24.  
**Look:** clean SaaS, ivory/white, no parchment textures, no Cinzel/Cormorant/Pinyon in product.

## B. Invite templates (scoped `[data-template="<id>"]`)

Fonts load only in `src/lib/invite/fonts.ts` via `w/[slug]` + `demo/[templateId]` layouts.

### Royal Temple (live reference — clone then re-skin)

Colors (`tokens.css`):

| Role | Hex |
| --- | --- |
| maroon-deep / maroon / crimson | `#4A0E1E` / `#7A1F2B` / `#A32638` |
| gold / gold-light / marigold | `#B8801A` / `#F2C45A` / `#F29A1F` |
| cream / parchment / ink / muted | `#FFF6E5` / `#F6EEDB` / `#2B1418` / `#6B4A45` |
| on-dark / gold-text | `#FFF2D6` / `#8A5F0E` |
| teal / indigo / plum | `#0F6E7A` / `#140F3F` / `#2A1A4E` |

Event accents: Haldi yellow→marigold · Mehendi green · Sangeet rose→crimson · Pheras crimson→maroon · Reception purple→plum.

**Fonts (roles):**
- Display / H2 / H3 / lead / Hindi accent → Cormorant Garamond + Tiro Devanagari fallback (`--font-cormorant`, `--font-tiro`)
- Script (“weds” / and) → Pinyon Script (`--font-pinyon`)
- Eyebrow labels → Cinzel 500/600 (`--font-cinzel-label`) or Marcellus SC
- Body / UI → Jost (`--font-jost`)

**Type (exact px, `rt-system.css` — no clamp for audit):**

| Role | ≤767 | 768–1279 | ≥1280 |
| --- | --- | --- | --- |
| display | 56 | 80 | 104 |
| h2 | 36 | 48 | 64 |
| h3 | 28 | 32 | 36 |
| lead | 20 | 22 | 24 |
| body | 16 | 17 | 18 |
| label/caption | 13 | 14 | 14 |

**Layout:** gutter 20/32/48 · container max 100%/720/1200 · narrow 100%/640/720 · measure 56–60ch · sec-py 64/96/128 · space 4…128.  
Classes: `.rt-container`, `.rt-head` (centered), `.rt-display|.rt-h2|.rt-h3|.rt-lead|.rt-body|.rt-eyebrow|.rt-label`.

## UX floors (all surfaces)

- One alignment per section; hit ≥44×44; labels ≥13px; `text-wrap: balance` heads, `pretty` body.
- Flat colour band ≤40px; focus ring visible; `prefers-reduced-motion` skips auto-waits / Lenis smooth.
- Sticky chrome never covers CTAs; Hindi: `?lang=hi` + `<html lang>` + no mixed-script lines.
- Hero: brand/names first, one headline, one support, one CTA group, full-bleed art — no card stacks in hero.
- Anti-slop: no purple SaaS glow, no generic cream+terracotta “AI default”, no pill clusters, no floating badges on hero media, no Inter/Roboto on invites.

## Motion

Invite: GSAP + ScrollTrigger; envelope open is the hero moment; ≤3 intentional motions per scroll chapter. Product: subtle reveal only. Respect reduced motion.
