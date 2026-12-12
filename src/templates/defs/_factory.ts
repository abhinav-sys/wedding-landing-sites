import { mergeKernelMessages } from "@/templates/kernel/messages";
import type { TemplateDef } from "@/templates/kernel/def";

type MetaInput = TemplateDef["meta"];
type SkinInput = Omit<TemplateDef["skin"], "radii"> & {
  radii?: TemplateDef["skin"]["radii"];
};

const DEFAULT_SECTIONS: TemplateDef["sections"] = [
  "invitation",
  "story",
  "events",
  "countdown",
  "gallery",
  "rsvp",
  "venue",
  "footer",
];

export function makeDef(opts: {
  meta: MetaInput;
  skin: SkinInput;
  opening: TemplateDef["opening"];
  frame: TemplateDef["frame"];
  layout?: TemplateDef["layout"];
  messageOverrides?: { en?: Record<string, string>; hi?: Record<string, string> };
  art?: Omit<NonNullable<TemplateDef["art"]>, "scenes"> & {
    scenes?: NonNullable<TemplateDef["art"]>["scenes"];
  };
  shloka?: TemplateDef["shloka"];
  sections?: TemplateDef["sections"];
}): TemplateDef {
  const id = opts.meta.id;
  const kitBase = `/templates/${id}`;
  return {
    meta: opts.meta,
    skin: {
      ...opts.skin,
      radii: opts.skin.radii ?? {
        card: "20px",
        pill: "999px",
        arch: "999px 999px 24px 24px",
      },
    },
    opening: opts.opening,
    frame: opts.frame,
    kit: {
      hero: `${kitBase}/scenes/hero-m-576w`,
      pavilion: `${kitBase}/scenes/pavilion-1024w`,
      medallion: `${kitBase}/ui/medallion-640w`,
      galleryDemo: [1, 2, 3, 4].map((n) => `${kitBase}/demo/gallery-${n}.webp`),
    },
    layout: opts.layout ?? { hero: "split", events: "cards" },
    art: opts.art ? { ...opts.art, scenes: opts.art.scenes ?? {} } : undefined,
    shloka: opts.shloka,
    sections: opts.sections ?? DEFAULT_SECTIONS,
    messages: mergeKernelMessages(opts.messageOverrides),
  };
}

/** Premium kit paths under /templates/<id>/art/. */
export function premiumArt(id: string): NonNullable<TemplateDef["art"]> {
  const b = `/templates/${id}/art`;
  return {
    gateDoors: `${b}/gate-doors`,
    seal: `${b}/seal`,
    deity: `${b}/deity`,
    garland: `${b}/garland`,
    scenes: {
      haldi: `${b}/scene-haldi`,
      mehendi: `${b}/scene-mehendi`,
      sangeet: `${b}/scene-sangeet`,
      pheras: `${b}/scene-pheras`,
      reception: `${b}/scene-reception`,
    },
    closing: `${b}/closing`,
    hero: `${b}/hero`,
  };
}

export const FONT_CLASSIC = {
  display: "var(--font-playfair), Georgia, serif",
  script: "var(--font-great-vibes), cursive",
  body: "var(--font-lora), Georgia, serif",
  label: "var(--font-cinzel-label), serif",
  hindi: "var(--font-tiro), serif",
};

export const FONT_TEMPLE = {
  display: "var(--font-cormorant), Georgia, serif",
  script: "var(--font-pinyon), cursive",
  body: "var(--font-jost), system-ui, sans-serif",
  label: "var(--font-cinzel-label), serif",
  hindi: "var(--font-tiro), serif",
};
