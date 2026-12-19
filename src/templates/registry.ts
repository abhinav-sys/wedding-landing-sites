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
  "deepotsav-ghat": () => import("@/templates/deepotsav-ghat"),
  "banyan-vows": () => import("@/templates/banyan-vows"),
  "monsoon-courtyard": () => import("@/templates/monsoon-courtyard"),
  "saffron-caravan": () => import("@/templates/saffron-caravan"),
  "sheesh-mahal": () => import("@/templates/sheesh-mahal"),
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
  "deepotsav-ghat": {
    id: "deepotsav-ghat",
    name: "Deepotsav Ghat",
    hindiName: "दीपोत्सव घाट",
    blurb: "Light the lamps and drift down a dusk river under marigold arches.",
    religion: "hindu-north",
    priceTierInr: 2999,
    previewCard: "/templates/deepotsav-ghat/preview.jpg",
    supportsHindi: true,
    status: "live",
    accent: "#12414A",
    previewGradient: "from-[#06222B] via-[#A2506A] to-[#F08A3C]",
    listed: true,
  },
  "banyan-vows": {
    id: "banyan-vows",
    name: "Banyan Vows",
    hindiName: "वट वचन",
    blurb: "Ribbons and lanterns under an old banyan tree.",
    religion: "modern",
    priceTierInr: 2999,
    previewCard: "/templates/banyan-vows/preview.jpg",
    supportsHindi: true,
    status: "live",
    accent: "#2F4A2A",
    previewGradient: "from-[#0B1A14] via-[#1F4434] to-[#C98A4B]",
    // Unlisted until reviewed against the finishing checklist.
    listed: false,
  },
  "monsoon-courtyard": {
    id: "monsoon-courtyard",
    name: "Monsoon Courtyard",
    hindiName: "सावन आँगन",
    blurb: "Rain on a tiled courtyard with brass pots.",
    religion: "modern",
    priceTierInr: 2999,
    previewCard: "/templates/monsoon-courtyard/preview.jpg",
    supportsHindi: true,
    status: "live",
    accent: "#23505C",
    previewGradient: "from-[#2B3D48] via-[#5F7C87] to-[#9FB4B6]",
    // Unlisted until reviewed against the finishing checklist.
    listed: false,
  },
  "sheesh-mahal": {
    id: "sheesh-mahal",
    name: "Sheesh Mahal",
    hindiName: "शीश महल",
    blurb: "Walk through chambers of mirror and gold, one for each celebration.",
    religion: "modern",
    priceTierInr: 2999,
    previewCard: "/templates/sheesh-mahal/preview.jpg",
    supportsHindi: true,
    status: "live",
    accent: "#7A2A52",
    previewGradient: "from-[#12061A] via-[#3A1140] to-[#7A3A22]",
    listed: true,
  },
  "saffron-caravan": {
    id: "saffron-caravan",
    name: "Saffron Caravan",
    hindiName: "केसरिया कारवाँ",
    blurb: "A desert journey of tents and camel bells.",
    religion: "modern",
    priceTierInr: 2999,
    previewCard: "/templates/saffron-caravan/preview.jpg",
    supportsHindi: true,
    status: "live",
    accent: "#B5651D",
    previewGradient: "from-[#10133A] via-[#3B2A66] to-[#D9642E]",
    // Unlisted until reviewed against the finishing checklist.
    listed: false,
  },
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
