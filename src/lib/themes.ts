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
  /** Royal-temple: Marcellus SC eyebrows */
  fontEyebrow?: string;
  /** Royal-temple: Tiro Devanagari Hindi */
  fontHindi?: string;
  /** Royal-temple parchment panel fill */
  parchment?: string;
  /** Royal-temple deep maroon (CTA / ink emphasis) */
  deepMaroon?: string;
  /** Royal-temple highlight gold (#F1D27A) */
  highlightGold?: string;
  motifs: {
    hero: "temple" | "peacock" | "palace" | "kerala" | "floral" | "anand" | "lotus" | "mughal";
    footer: "elephant" | "lotus" | "diya" | "palms" | "rose" | "marigold" | "jaali";
    ornaments: "bells" | "toran" | "jharokha" | "lamps" | "petals" | "phulkari" | "pond" | "marble";
  };
};

export const THEMES: Record<TemplateId, ThemeTokens> = {
  "royal-temple": {
    id: "royal-temple",
    ivory: "#FBF6EC",
    brown: "#6E1F2A",
    gold: "#B8893B",
    terracotta: "#E0752D",
    green: "#3F5B3A",
    pink: "#D48C9A",
    heroOverlay: "linear-gradient(180deg,#FBF6EC 0%,#F3E7D3 48%,#E8D4B0 100%)",
    accentSoft: "#F3E7D3",
    frame: "#B8893B",
    cta: "#4A1018",
    fontDisplay: "var(--font-cormorant)",
    fontScript: "var(--font-pinyon)",
    fontBody: "var(--font-jost)",
    fontEyebrow: "var(--font-marcellus-sc)",
    fontHindi: "var(--font-tiro)",
    parchment: "#F3E7D3",
    deepMaroon: "#4A1018",
    highlightGold: "#F1D27A",
    motifs: { hero: "temple", footer: "elephant", ornaments: "bells" },
  },
  "peacock-garden": {
    id: "peacock-garden",
    ivory: "#F6F1E4",
    brown: "#0B3B3A",
    gold: "#B8912E",
    terracotta: "#C9607A",
    green: "#14624F",
    pink: "#C9607A",
    heroOverlay: "linear-gradient(180deg,#0B3B3A 0%,#12506B 60%,#F0D98C 100%)",
    accentSoft: "#E6EEE3",
    frame: "#B8912E",
    cta: "#0B3B3A",
    fontDisplay: "var(--font-playfair)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-lora)",
    fontEyebrow: "var(--font-cinzel-label)",
    fontHindi: "var(--font-tiro)",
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
  "lotus-pond": {
    id: "lotus-pond",
    ivory: "#F8FBFC",
    brown: "#1E3330",
    gold: "#C6A15B",
    terracotta: "#C47A8A",
    green: "#3E6B58",
    pink: "#E7A0B4",
    heroOverlay: "linear-gradient(180deg,#e7f3f6 0%,#d5ebe4 42%,#f3d5df 100%)",
    accentSoft: "#E5F2EE",
    frame: "#3E6B58",
    cta: "#1E3330",
    fontDisplay: "var(--font-playfair)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-cormorant)",
    motifs: { hero: "lotus", footer: "elephant", ornaments: "pond" },
  },
  "mughal-marble": {
    id: "mughal-marble",
    ivory: "#F7F4EF",
    brown: "#2C2420",
    gold: "#B08D57",
    terracotta: "#8C3A3A",
    green: "#1F6B5A",
    pink: "#D7A3A3",
    heroOverlay: "linear-gradient(180deg,#fbf8f3 0%,#f0e6d8 48%,#e4efe9 100%)",
    accentSoft: "#EFE6DA",
    frame: "#1F6B5A",
    cta: "#8C3A3A",
    fontDisplay: "var(--font-cinzel)",
    fontScript: "var(--font-great-vibes)",
    fontBody: "var(--font-cormorant)",
    motifs: { hero: "mughal", footer: "jaali", ornaments: "marble" },
  },
  "sindoor-maroon": {
    id: "sindoor-maroon",
    ivory: "#FBF3EA",
    brown: "#6E1A24",
    gold: "#C99A3B",
    terracotta: "#9B3040",
    green: "#3F5B3A",
    pink: "#C9607A",
    heroOverlay: "linear-gradient(180deg,#6E1A24 0%,#9B3040 55%,#F2C45A 100%)",
    accentSoft: "#F7E7DC",
    frame: "#C99A3B",
    cta: "#6E1A24",
    fontDisplay: "var(--font-cormorant)",
    fontScript: "var(--font-pinyon)",
    fontBody: "var(--font-jost)",
    fontEyebrow: "var(--font-cinzel-label)",
    fontHindi: "var(--font-tiro)",
    motifs: { hero: "temple", footer: "lotus", ornaments: "toran" },
  },
};
