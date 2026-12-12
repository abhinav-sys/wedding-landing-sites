import type { TemplateDef } from "@/templates/kernel/def";

/** Inject skin as CSS custom properties on the root template node (client-safe, zero zod). */
export function skinToCssVars(def: TemplateDef): Record<string, string> {
  const c = def.skin.colors;
  const f = def.skin.fonts;
  const e = def.skin.eventAccents;
  const r = def.skin.radii;
  return {
    "--kn-bg": c.bg,
    "--kn-paper": c.paper,
    "--kn-ink": c.ink,
    "--kn-muted": c.muted,
    "--kn-accent": c.accent,
    "--kn-accent-soft": c.accentSoft,
    "--kn-gold": c.gold,
    "--kn-gold-light": c.goldLight,
    "--kn-on-dark": c.onDark,
    "--kn-on-dark-muted": c.onDarkMuted,
    "--kn-rose": c.rose ?? "#c9607a",
    "--kn-plum": c.plum ?? "#3b2a5c",
    "--kn-font-display": f.display,
    "--kn-font-script": f.script,
    "--kn-font-body": f.body,
    "--kn-font-label": f.label,
    "--kn-font-hindi": f.hindi,
    "--kn-acc-haldi": e.haldi,
    "--kn-acc-mehendi": e.mehendi,
    "--kn-acc-sangeet": e.sangeet,
    "--kn-acc-pheras": e.pheras,
    "--kn-acc-reception": e.reception,
    "--kn-r-card": r.card,
    "--kn-r-pill": r.pill,
    "--kn-r-arch": r.arch,
  };
}
