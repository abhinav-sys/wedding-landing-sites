import { z } from "zod";

export const templateStatusSchema = z.enum(["draft", "preview", "live"]);

export const templateMetaConfigSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(2),
  hindiName: z.string().min(1),
  blurb: z.string().min(4),
  religion: z.enum(["hindu-north", "hindu-south", "sikh", "muslim", "christian", "modern"]),
  priceTierInr: z.number().int().positive(),
  tier: z.enum(["signature", "royal", "atelier"]).default("royal"),
  status: templateStatusSchema,
  listed: z.boolean(),
  supportsHindi: z.boolean(),
  previewCard: z.string(),
  ogBase: z.string().optional(),
  accent: z.string(),
  previewGradient: z.string(),
});

export const templateTokensSchema = z.object({
  colors: z.object({
    bg: z.string(),
    paper: z.string(),
    ink: z.string(),
    muted: z.string(),
    accent: z.string(),
    gold: z.string(),
    goldLight: z.string(),
    maroon: z.string(),
    indigo: z.string().optional(),
  }),
  fonts: z.object({
    display: z.string(),
    script: z.string(),
    body: z.string(),
    deva: z.string(),
  }),
  scale: z.object({
    eyebrowPx: z.number().min(12),
    bodyPx: z.number().min(14),
    heroClamp: z.string(),
    h2Clamp: z.string(),
  }),
  radii: z.object({
    card: z.string(),
    arch: z.string(),
    pill: z.string(),
  }),
  shadows: z.object({
    card: z.string(),
    lift: z.string(),
  }),
});

export const templateOpeningSchema = z.object({
  kind: z.enum(["envelope", "doors", "scroll"]),
  assets: z.object({
    paperTexture: z.string(),
    mandalaOverlay: z.string().optional(),
    ganeshSvg: z.string().optional(),
  }),
  timelineOverrides: z
    .object({
      openDurationSec: z.number().positive().max(4).default(2.85),
      repeatDurationSec: z.number().positive().max(2).default(1.2),
      reducedMotionMs: z.number().int().positive().max(800).default(400),
    })
    .default({ openDurationSec: 2.85, repeatDurationSec: 1.2, reducedMotionMs: 400 }),
  cues: z.object({
    open: z.string(),
    sealBreak: z.string().optional(),
    flap: z.string().optional(),
    slide: z.string().optional(),
    shimmer: z.string().optional(),
    bell: z.string().optional(),
  }),
});

export const templateSceneConfigSchema = z.object({
  id: z.string().min(1),
  component: z.enum(["approach", "invitation", "celebrations", "scene"]),
  pin: z.boolean(),
  durationVh: z.number().nonnegative(),
  assets: z.array(z.string()).default([]),
});

export const templateSectionEntrySchema = z.object({
  id: z.enum([
    "story",
    "events",
    "countdown",
    "gallery",
    "family",
    "dress",
    "rsvp",
    "shagun",
    "venue",
    "footer",
  ]),
  enabled: z.boolean().default(true),
});

export const eventArtEntrySchema = z.object({
  src: z.string(),
  alt: z.string(),
  hindiLabel: z.string(),
});

/** Legacy cinematic config (royal-temple). Volume-line templates use TemplateDef in kernel/def.ts. */
export const templateConfigSchema = z.object({
  meta: templateMetaConfigSchema,
  tokens: templateTokensSchema,
  opening: templateOpeningSchema,
  scenes: z.array(templateSceneConfigSchema).min(1),
  sections: z.array(templateSectionEntrySchema).min(1),
  eventArt: z.object({
    haldi: eventArtEntrySchema,
    mehendi: eventArtEntrySchema,
    sangeet: eventArtEntrySchema,
    baraat: eventArtEntrySchema,
    phere: eventArtEntrySchema,
    reception: eventArtEntrySchema,
  }),
  audio: z.object({
    music: z.string(),
    ambienceBirds: z.string().optional(),
    cues: z.object({
      open: z.string(),
      sealBreak: z.string().optional(),
      flap: z.string().optional(),
      slide: z.string().optional(),
      shimmer: z.string().optional(),
      bell: z.string().optional(),
    }),
  }),
  messages: z.object({
    en: z.record(z.string(), z.string()),
    hi: z.record(z.string(), z.string()),
  }),
});

export type TemplateConfig = z.infer<typeof templateConfigSchema>;
export type TemplateStatus = z.infer<typeof templateStatusSchema>;

/** Validate a template config at build/check/runtime. */
export function parseTemplateConfig(raw: unknown): TemplateConfig {
  return templateConfigSchema.parse(raw);
}
