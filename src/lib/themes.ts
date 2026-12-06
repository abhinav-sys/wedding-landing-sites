import type { TemplateId } from "@/lib/schema";

export type ThemeTokens = {
  id: TemplateId;
  ivory: string;
  brown: string;
  gold: string;
  terracotta: string;
  green: string;
  pink: string;
  heroOverlay: string;
  accentSoft: string;
  frame: string;
  cta: string;
  fontDisplay: string;
  fontScript: string;
  fontBody: string;
  motifs: {
    hero: "temple" | "peacock" | "palace" | "kerala" | "floral" | "anand";
    footer: "elephant" | "lotus" | "diya" | "palms" | "rose" | "marigold";
    ornaments: "bells" | "toran" | "jharokha" | "lamps" | "petals" | "phulkari";
  };
};

export const THEMES: Record<TemplateId, ThemeTokens> = {
  "royal-temple": {
    id: "royal-temple",
    ivory: "#FDFBF7",
    brown: "#3E2723",
    gold: "#C5A059",
    terracotta: "#CC7755",
    green: "#4A5D4E",
    pink: "#D48C9A",
    heroOverlay: "linear-gradient(180deg,#f7efe3 0%,#f3e0c8 45%,#e8c9a0 100%)",
    accentSoft: "#F3E4D0",
    frame: "#C5A059",
    cta: "#4A5D4E",
    fontDisplay: "var(--font-cinzel)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-lora)",
    motifs: { hero: "temple", footer: "elephant", ornaments: "bells" },
  },
  "peacock-garden": {
    id: "peacock-garden",
    ivory: "#F7FBF8",
    brown: "#243028",
    gold: "#BFA46A",
    terracotta: "#B86B4B",
    green: "#2F5D4A",
    pink: "#D48C9A",
    heroOverlay: "linear-gradient(180deg,#eef6f0 0%,#d5e8dc 50%,#b7cfc0 100%)",
    accentSoft: "#DCE9DF",
    frame: "#2F5D4A",
    cta: "#2F5D4A",
    fontDisplay: "var(--font-cinzel)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-lora)",
    motifs: { hero: "peacock", footer: "lotus", ornaments: "toran" },
  },
  "rajasthani-palace": {
    id: "rajasthani-palace",
    ivory: "#FDF8F3",
    brown: "#3E2723",
    gold: "#C5A059",
    terracotta: "#CC7755",
    green: "#4A5D4E",
    pink: "#D48C9A",
    heroOverlay: "linear-gradient(180deg,#fff4ea 0%,#f0d7c4 50%,#e2b089 100%)",
    accentSoft: "#F0D7C4",
    frame: "#CC7755",
    cta: "#CC7755",
    fontDisplay: "var(--font-playfair)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-cormorant)",
    motifs: { hero: "palace", footer: "diya", ornaments: "jharokha" },
  },
  "kerala-temple": {
    id: "kerala-temple",
    ivory: "#FBF8F2",
    brown: "#2C1810",
    gold: "#C4A574",
    terracotta: "#A85A3A",
    green: "#3E5C3A",
    pink: "#D48C9A",
    heroOverlay: "linear-gradient(180deg,#f7f1e4 0%,#e6d7b8 55%,#c4a574 100%)",
    accentSoft: "#E6D7B8",
    frame: "#8B4513",
    cta: "#3E5C3A",
    fontDisplay: "var(--font-cinzel)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-lora)",
    motifs: { hero: "kerala", footer: "palms", ornaments: "lamps" },
  },
  "minimal-floral": {
    id: "minimal-floral",
    ivory: "#FFF9FB",
    brown: "#3E2723",
    gold: "#C5A059",
    terracotta: "#CC7755",
    green: "#4A5D4E",
    pink: "#D48C9A",
    heroOverlay: "linear-gradient(180deg,#fff9fb 0%,#f5e4e8 55%,#e8c9d1 100%)",
    accentSoft: "#F5E4E8",
    frame: "#D48C9A",
    cta: "#4A5D4E",
    fontDisplay: "var(--font-playfair)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-montserrat)",
    motifs: { hero: "floral", footer: "rose", ornaments: "petals" },
  },
  "anand-karaj": {
    id: "anand-karaj",
    ivory: "#FFF8F0",
    brown: "#3E2723",
    gold: "#D4A017",
    terracotta: "#C45C26",
    green: "#4A5D4E",
    pink: "#D48C9A",
    heroOverlay: "linear-gradient(180deg,#fff8f0 0%,#f5d9b8 50%,#e8b57a 100%)",
    accentSoft: "#F5D9B8",
    frame: "#C45C26",
    cta: "#C45C26",
    fontDisplay: "var(--font-cinzel)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-lora)",
    motifs: { hero: "anand", footer: "marigold", ornaments: "phulkari" },
  },
};
