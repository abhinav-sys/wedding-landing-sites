import type { TemplateId } from "@/lib/schema";
import type { TemplateDef } from "@/templates/kernel/def";
import { anandKarajDef } from "@/templates/defs/anand-karaj";
import { keralaTempleDef } from "@/templates/defs/kerala-temple";
import { lotusPondDef } from "@/templates/defs/lotus-pond";
import { minimalFloralDef } from "@/templates/defs/minimal-floral";
import { mughalMarbleDef } from "@/templates/defs/mughal-marble";
import { peacockGardenDef } from "@/templates/defs/peacock-garden";
import { rajasthaniPalaceDef } from "@/templates/defs/rajasthani-palace";
import { sindoorMaroonDef } from "@/templates/defs/sindoor-maroon";

/** Volume-line TemplateDefs (kernel-driven). Royal Temple stays bespoke. */
export const KERNEL_DEFS: Partial<Record<TemplateId, TemplateDef>> = {
  "peacock-garden": peacockGardenDef,
  "rajasthani-palace": rajasthaniPalaceDef,
  "anand-karaj": anandKarajDef,
  "kerala-temple": keralaTempleDef,
  "mughal-marble": mughalMarbleDef,
  "lotus-pond": lotusPondDef,
  "minimal-floral": minimalFloralDef,
  "sindoor-maroon": sindoorMaroonDef,
};

export const KERNEL_DEF_LIST: TemplateDef[] = Object.values(KERNEL_DEFS).filter(
  Boolean,
) as TemplateDef[];
