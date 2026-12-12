import { z } from "zod";
import { templateMetaConfigSchema, templateStatusSchema } from "@/templates/engine/schema";

export const openingKindSchema = z.enum([
  "doors",
  "envelope",
  "seal",
  "curtains",
  "scroll",
  "jharokha",
  "image-doors",
]);

export const frameMotifSchema = z.enum([
  "arch",
  "jharokha",
  "scallop",
  "lotus",
  "geometric",
]);

export const heroLayoutSchema = z.enum(["split", "centered", "full-bleed"]);
export const eventsLayoutSchema = z.enum(["cards", "timeline"]);

export const skinColorsSchema = z.object({
  bg: z.string(),
  paper: z.string(),
  ink: z.string(),
  muted: z.string(),
  accent: z.string(),
  accentSoft: z.string(),
  gold: z.string(),
  goldLight: z.string(),
  onDark: z.string(),
  onDarkMuted: z.string(),
  rose: z.string().optional(),
  plum: z.string().optional(),
});

export const skinFontsSchema = z.object({
  display: z.string(),
  script: z.string(),
  body: z.string(),
  label: z.string(),
  hindi: z.string(),
});

export const eventAccentsSchema = z.object({
  haldi: z.string(),
  mehendi: z.string(),
  sangeet: z.string(),
  pheras: z.string(),
  reception: z.string(),
});

export const artKitSchema = z.object({
  hero: z.string().describe("Base path without extension, e.g. /templates/x/scenes/hero-m-576w"),
  pavilion: z.string(),
  medallion: z.string(),
  galleryDemo: z.array(z.string()).max(8).default([]),
});

/** Optional premium art. Paths are bases without extension (.avif / .webp siblings). */
export const premiumArtSchema = z.object({
  gateDoors: z.string(),
  seal: z.string(),
  deity: z.string(),
  garland: z.string(),
  scenes: z
    .object({
      haldi: z.string().optional(),
      mehendi: z.string().optional(),
      mehndi: z.string().optional(),
      sangeet: z.string().optional(),
      pheras: z.string().optional(),
      reception: z.string().optional(),
    })
    .default({}),
  closing: z.string().optional(),
  hero: z.string().optional(),
});

export const shlokaSchema = z.object({
  en: z.string(),
  hi: z.string(),
});

export const templateDefSchema = z.object({
  meta: templateMetaConfigSchema,
  skin: z.object({
    colors: skinColorsSchema,
    fonts: skinFontsSchema,
    eventAccents: eventAccentsSchema,
    radii: z
      .object({
        card: z.string().default("20px"),
        pill: z.string().default("999px"),
        arch: z.string().default("999px 999px 24px 24px"),
      })
      .default({ card: "20px", pill: "999px", arch: "999px 999px 24px 24px" }),
  }),
  opening: z.object({
    kind: openingKindSchema,
    storageKey: z.string().optional(),
  }),
  frame: frameMotifSchema,
  kit: artKitSchema,
  art: premiumArtSchema.optional(),
  shloka: shlokaSchema.optional(),
  layout: z
    .object({
      hero: heroLayoutSchema.default("split"),
      events: eventsLayoutSchema.default("cards"),
    })
    .default({ hero: "split", events: "cards" }),
  sections: z
    .array(
      z.enum([
        "blessing",
        "invitation",
        "story",
        "events",
        "countdown",
        "gallery",
        "rsvp",
        "venue",
        "footer",
      ]),
    )
    .default([
      "invitation",
      "story",
      "events",
      "countdown",
      "gallery",
      "rsvp",
      "venue",
      "footer",
    ]),
  messages: z.object({
    en: z.record(z.string(), z.string()),
    hi: z.record(z.string(), z.string()),
  }),
});

export type TemplateDef = z.infer<typeof templateDefSchema>;
export type OpeningKind = z.infer<typeof openingKindSchema>;
export type FrameMotif = z.infer<typeof frameMotifSchema>;
export type TemplateStatus = z.infer<typeof templateStatusSchema>;

export function parseTemplateDef(raw: unknown): TemplateDef {
  return templateDefSchema.parse(raw);
}

/** Inject skin as CSS custom properties on the root template node. */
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
