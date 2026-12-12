import type { TemplateId } from "@/lib/schema";
import { KERNEL_DEFS } from "@/templates/defs";
import type { TemplateMeta, TemplateModule } from "@/templates/types";

export const TEMPLATES: Record<TemplateId, () => Promise<TemplateModule>> = {
  "royal-temple": () => import("@/templates/royal-temple"),
  "peacock-garden": () => import("@/templates/peacock-garden"),
  "rajasthani-palace": () => import("@/templates/rajasthani-palace"),
  "kerala-temple": () => import("@/templates/kerala-temple"),
  "minimal-floral": () => import("@/templates/minimal-floral"),
  "anand-karaj": () => import("@/templates/anand-karaj"),
  "lotus-pond": () => import("@/templates/lotus-pond"),
  "mughal-marble": () => import("@/templates/mughal-marble"),
  "sindoor-maroon": () => import("@/templates/sindoor-maroon"),
};

function fromDef(id: TemplateId): TemplateMeta | null {
  const def = KERNEL_DEFS[id];
  if (!def) return null;
  return {
    id,
    name: def.meta.name,
    hindiName: def.meta.hindiName,
    blurb: def.meta.blurb,
    religion: def.meta.religion,
    priceTierInr: def.meta.priceTierInr,
    previewCard: def.meta.previewCard,
    supportsHindi: def.meta.supportsHindi,
    status: def.meta.status,
    accent: def.meta.accent,
    previewGradient: def.meta.previewGradient,
    listed: def.meta.listed,
  };
}

/** Sync meta map for marketing / dashboard (no dynamic import). */
export const TEMPLATE_META_SYNC: Record<TemplateId, TemplateMeta> = {
  "royal-temple": {
    id: "royal-temple",
    name: "Royal Temple",
    hindiName: "राजसी मंदिर",
    blurb: "Mandir silhouette, hanging bells, misty hills — ceremonial grandeur.",
    religion: "hindu-north",
    priceTierInr: 1499,
    previewCard: "/templates/royal-temple/scenes/s1-sky-m-1080w.webp",
    supportsHindi: true,
    status: "live",
    accent: "#7A1F2B",
    previewGradient: "from-[#FDFBF7] via-[#F3E4D0] to-[#E8C9A0]",
    listed: true,
  },
  "peacock-garden": fromDef("peacock-garden")!,
  "rajasthani-palace": fromDef("rajasthani-palace")!,
  "kerala-temple": fromDef("kerala-temple")!,
  "minimal-floral": fromDef("minimal-floral")!,
  "anand-karaj": fromDef("anand-karaj")!,
  "lotus-pond": fromDef("lotus-pond")!,
  "mughal-marble": fromDef("mughal-marble")!,
  "sindoor-maroon": fromDef("sindoor-maroon")!,
};

export function isTemplateListed(meta: TemplateMeta): boolean {
  return (
    meta.listed !== false &&
    (meta.status === "live" || meta.status === "ready" || meta.status === "preview")
  );
}

export function listedTemplateMeta(): TemplateMeta[] {
  return Object.values(TEMPLATE_META_SYNC).filter(isTemplateListed);
}
