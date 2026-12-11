import type { TemplateId } from "@/lib/schema";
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
};

/** Sync meta map for marketing / dashboard (no dynamic import). */
export const TEMPLATE_META_SYNC: Record<TemplateId, TemplateMeta> = {
  "royal-temple": {
    id: "royal-temple",
    name: "Royal Temple",
    hindiName: "राजसी मंदिर",
    blurb: "Mandir silhouette, hanging bells, misty hills — ceremonial grandeur.",
    religion: "hindu-north",
    priceTierInr: 999,
    previewCard: "/templates/royal-temple/scenes/s1-sky-m-1080w.webp",
    supportsHindi: true,
    status: "live",
    accent: "#7A1F2B",
    previewGradient: "from-[#FDFBF7] via-[#F3E4D0] to-[#E8C9A0]",
    listed: true,
  },
  "peacock-garden": {
    id: "peacock-garden",
    name: "Peacock Garden",
    hindiName: "मोर बाग",
    blurb: "Twilight peacocks, a jaali garden gate, and jewel-teal gold — a Mughal-miniature evening.",
    religion: "hindu-north",
    priceTierInr: 999,
    previewCard: "/templates/peacock-garden/scenes/hero-m-576w.webp",
    supportsHindi: true,
    status: "draft",
    accent: "#0B3B3A",
    previewGradient: "from-[#F6F1E4] via-[#CFE0D6] to-[#0B3B3A]",
    listed: false,
  },
  "rajasthani-palace": {
    id: "rajasthani-palace",
    name: "Rajasthani Palace",
    hindiName: "राजस्थानी महल",
    blurb: "Scalloped arches, jharokha borders, desert-sunset romance.",
    religion: "hindu-north",
    priceTierInr: 999,
    previewCard: "",
    supportsHindi: true,
    status: "draft",
    accent: "#CC7755",
    previewGradient: "from-[#FDF8F3] via-[#F0D7C4] to-[#E2B089]",
    listed: false,
  },
  "kerala-temple": {
    id: "kerala-temple",
    name: "Kerala Temple",
    hindiName: "केरल मंदिर",
    blurb: "Coconut palms, lamp rows, and South Indian temple calm.",
    religion: "hindu-south",
    priceTierInr: 999,
    previewCard: "",
    supportsHindi: true,
    status: "draft",
    accent: "#8B4513",
    previewGradient: "from-[#FBF8F2] via-[#E6D7B8] to-[#C4A574]",
    listed: false,
  },
  "minimal-floral": {
    id: "minimal-floral",
    name: "Minimal Floral",
    hindiName: "कोमल पुष्प",
    blurb: "Airy pastels, soft serif type, curved photo carousel focus.",
    religion: "modern",
    priceTierInr: 999,
    previewCard: "",
    supportsHindi: true,
    status: "draft",
    accent: "#D48C9A",
    previewGradient: "from-[#FFF9FB] via-[#F5E4E8] to-[#E8C9D1]",
    listed: false,
  },
  "anand-karaj": {
    id: "anand-karaj",
    name: "Anand Karaj",
    hindiName: "ਆਨੰਦ ਕਾਰਜ",
    blurb: "Punjabi/Sikh-friendly calm — khanda motif, marigold warmth, seva spirit.",
    religion: "sikh",
    priceTierInr: 999,
    previewCard: "",
    supportsHindi: false,
    status: "draft",
    accent: "#C45C26",
    previewGradient: "from-[#FFF8F0] via-[#F5D9B8] to-[#E8B57A]",
    listed: false,
  },
  "lotus-pond": {
    id: "lotus-pond",
    name: "Lotus Pond",
    hindiName: "कमल सरोवर",
    blurb: "An elephant in a lotus pond, a pavilion, and pink water lilies.",
    religion: "hindu-north",
    priceTierInr: 999,
    previewCard: "",
    supportsHindi: true,
    status: "draft",
    accent: "#3E6B58",
    previewGradient: "from-[#F8FBFC] via-[#E5F2EE] to-[#F3D5DF]",
    listed: false,
  },
  "mughal-marble": {
    id: "mughal-marble",
    name: "Mughal Marble",
    hindiName: "संगमरमर",
    blurb: "White marble, jaali screens, and a charbagh garden in pietra dura.",
    religion: "muslim",
    priceTierInr: 999,
    previewCard: "",
    supportsHindi: true,
    status: "draft",
    accent: "#1F6B5A",
    previewGradient: "from-[#F7F4EF] via-[#EFE6DA] to-[#E4EFE9]",
    listed: false,
  },
};

export function isTemplateListed(meta: TemplateMeta): boolean {
  return (
    meta.listed !== false &&
    (meta.status === "live" || meta.status === "ready")
  );
}

export function listedTemplateMeta(): TemplateMeta[] {
  return Object.values(TEMPLATE_META_SYNC).filter(isTemplateListed);
}
