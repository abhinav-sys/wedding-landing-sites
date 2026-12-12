import { FONT_CLASSIC, makeDef, premiumArt } from "@/templates/defs/_factory";

export const minimalFloralDef = makeDef({
  meta: {
    id: "minimal-floral",
    name: "Minimal Floral",
    hindiName: "कोमल पुष्प",
    blurb: "Airy pastels, soft serif type, scalloped photo frames — quiet modern romance.",
    religion: "modern",
    priceTierInr: 1499,
    tier: "atelier",
    status: "preview",
    listed: true,
    supportsHindi: true,
    previewCard: "/templates/minimal-floral/scenes/hero-m-576w.webp",
    accent: "#7D3F4D",
    previewGradient: "from-[#FFF9FB] via-[#F5E4E8] to-[#7D3F4D]",
  },
  skin: {
    colors: {
      bg: "#FFF9FB",
      paper: "#F5E4E8",
      ink: "#3A2A2E",
      muted: "#6E585E",
      accent: "#7D3F4D",
      accentSoft: "#A86474",
      gold: "#9E7855",
      goldLight: "#F2DEC6",
      onDark: "#FFF9FB",
      onDarkMuted: "#F5E4E8",
      rose: "#D48C9A",
    },
    fonts: FONT_CLASSIC,
    eventAccents: {
      haldi: "linear-gradient(160deg, #e8d5c0, #c9a88a)",
      mehendi: "linear-gradient(160deg, #e8b0ba, #d48c9a)",
      sangeet: "linear-gradient(160deg, #c9a88a, #8b6b5a)",
      pheras: "linear-gradient(160deg, #d48c9a, #8b4a58)",
      reception: "linear-gradient(160deg, #f5e4e8, #d48c9a)",
    },
  },
  opening: { kind: "image-doors" },
  frame: "scallop",
  layout: { hero: "full-bleed", events: "cards" },
  art: premiumArt("minimal-floral"),
  shloka: {
    en: "Two lives, one quiet promise.",
    hi: "दो जीवन, एक शांत वचन।",
  },
  messageOverrides: {
    en: {
      "kn.gate.cta": "Unfurl the invitation",
      "kn.gate.greet": "A soft floral celebration awaits",
      "kn.story.title": "Petals and quiet promises",
    },
    hi: {
      "kn.gate.cta": "निमंत्रण खोलें",
      "kn.gate.greet": "एक कोमल पुष्प उत्सव आपका इंतज़ार है",
      "kn.story.title": "पंखुड़ियाँ और शांत वचन",
    },
  },
});
