import { mergeKernelMessages } from "@/templates/kernel/messages";
import { parseTemplateDef, type TemplateDef } from "@/templates/kernel/def";

type MetaInput = TemplateDef["meta"];
type SkinInput = Omit<TemplateDef["skin"], "radii"> & {
  radii?: TemplateDef["skin"]["radii"];
};

export function makeDef(opts: {
  meta: MetaInput;
  skin: SkinInput;
  opening: TemplateDef["opening"];
  frame: TemplateDef["frame"];
  layout?: TemplateDef["layout"];
  messageOverrides?: { en?: Record<string, string>; hi?: Record<string, string> };
}): TemplateDef {
  const id = opts.meta.id;
  const kitBase = `/templates/${id}`;
  return parseTemplateDef({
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
    messages: mergeKernelMessages(opts.messageOverrides),
  });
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
