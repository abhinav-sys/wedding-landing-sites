---
name: kalash-template-pipeline
description: >-
  How to scaffold, skin, asset-pack, gate, and ship Kalash wedding templates via
  TemplateConfig engine. Use when creating/editing templates, art packs, or
  template:new / template:check.
---

# Kalash Template Pipeline

## Inventory

| id | Status today | Notes |
| --- | --- | --- |
| `royal-temple` | **live** + listed | Reference implementation |
| `peacock-garden`, `rajasthani-palace`, `kerala-temple`, `lotus-pond`, `minimal-floral`, `anand-karaj`, `mughal-marble` | draft | 404 on live hosts via `src/proxy.ts` |
| `generic/` | engine fallback | shared non-cinematic sections |

Only **one** template listed until quality is first-class. Promote with `meta.status: "live"` + `listed: true` only after `template:check` + visual QA.

## Scaffold

```bash
npm run template:new <id> --religion=hindu-north --name="Display Name"
npm run template:check <id>
```

Creates `src/templates/<id>/{template.config.ts,index.tsx,messages.ts}` + `public/templates/<id>/{scenes,layers,ui,audio,events}/`.

## Config contract (`src/templates/engine/schema.ts`)

Every template exports Zod-validated `TemplateConfig`:
- `meta`: id, names, religion, tier, status, listed, accent, preview art
- `tokens.colors` + `tokens.fonts` + `tokens.scale` (eyebrowPx ≥12, bodyPx ≥14)
- `opening`: envelope | doors | scroll + cue paths
- `scenes[]` + `sections[]` (story/events/countdown/gallery/family/dress/rsvp/shagun/venue/footer)

Renderer: `TemplateRenderer` — keep section IDs stable; swap art + tokens + messages for a new look.

## Art pack rules

- Scenes as AVIF/WebP width tokens (`-1080w`, `-2560w`); ornaments exact on-disk widths in srcset (no phantom widths → 404).
- Opening payload (envelope audio pack) ≤150 KB total before first gesture beyond hero cue.
- Loop music: 30–60s MP3/AAC ≤400 KB, seamless; license in `docs/MUSIC.md` + `docs/ASSET_LICENSES.md`.
- Event vignettes: one colour world per ceremony (Haldi / Mehendi / Sangeet / Pheras / Reception).
- Per-template CSS under `src/templates/<id>/` scoped `[data-template="<id>"]` — never leak into `product.css`.

## Visual DNA per future template (pick ONE world)

| Template | World |
| --- | --- |
| peacock-garden | teal + emerald + gold filigree, garden pavilion |
| rajasthani-palace | sandstone + indigo night sky + brass |
| kerala-temple | coconut green + lamp gold + teak |
| lotus-pond | blush + lotus pink + mist teal |
| minimal-floral | ivory + soft charcoal + single botanical ink |
| anand-karaj | saffron + deep navy + Sikh motif restraint |
| mughal-marble | white marble + jade + inlay gold |

Each must feel **not** interchangeable after removing the logo. Full-bleed illustrated scenes > flat gradients.

## Ship checklist (before `listed: true`)

1. Unique palette + font roles in `template.config` tokens (may remap stacks; keep Devanagari coverage).
2. EN + HI messages complete; `?lang=hi` works.
3. Envelope/opening works offline of below-fold art; CTA ≤3s Fast-3G target.
4. `npm run template:check <id>` green; `qa:visual` / screenshots 390+1440.
5. Proxy: draft → 404 on production host; live → 200 on `/demo/<id>`.
