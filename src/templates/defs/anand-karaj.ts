import { FONT_CLASSIC, makeDef, premiumArt } from "@/templates/defs/_factory";

export const anandKarajDef = makeDef({
  meta: {
    id: "anand-karaj",
    name: "Anand Karaj",
    hindiName: "ਆਨੰਦ ਕਾਰਜ",
    blurb: "Calm saffron and navy, gurdwara-dome geometry, phulkari warmth — respectful and serene.",
    religion: "sikh",
    priceTierInr: 1499,
    tier: "royal",
    status: "preview",
    listed: true,
    supportsHindi: true,
    previewCard: "/templates/anand-karaj/scenes/hero-m-576w.webp",
    accent: "#1A2744",
    previewGradient: "from-[#FFF8F0] via-[#F5D9B8] to-[#1A2744]",
  },
  skin: {
    colors: {
      bg: "#FFF8F0",
      paper: "#F7ECDD",
      ink: "#1A2744",
      muted: "#5C6478",
      accent: "#1A2744",
      accentSoft: "#C45C26",
      gold: "#D4A017",
      goldLight: "#F0D98C",
      onDark: "#FFF8F0",
      onDarkMuted: "#F5D9B8",
    },
    fonts: FONT_CLASSIC,
    eventAccents: {
      haldi: "linear-gradient(160deg, #f0d98c, #d4a017)",
      mehendi: "linear-gradient(160deg, #c45c26, #8b3a1a)",
      sangeet: "linear-gradient(160deg, #3d4f7a, #1a2744)",
      pheras: "linear-gradient(160deg, #d4a017, #1a2744)",
      reception: "linear-gradient(160deg, #f5d9b8, #c45c26)",
    },
  },
  opening: { kind: "image-doors" },
  frame: "geometric",
  layout: { hero: "full-bleed", events: "cards" },
  art: premiumArt("anand-karaj"),
  shloka: {
    en: "Ik Onkar. There is one creator.",
    hi: "ੴ ਸਤਿ ਨਾਮੁ",
  },
  messageOverrides: {
    en: {
      "kn.hero.shloka": "ੴ ਸਤਿ ਨਾਮੁ",
      "kn.gate.cta": "Open with grace",
      "kn.gate.greet": "Anand Karaj — joyous union awaits",
      "kn.story.title": "Two families, one path of seva",
    },
    hi: {
      "kn.hero.shloka": "ੴ ਸਤਿ ਨਾਮੁ",
      "kn.gate.cta": "कृपा से खोलें",
      "kn.gate.greet": "आनंद कारज — आनंदमय मिलन आपका इंतज़ार है",
      "kn.story.title": "दो परिवार, सेवा का एक मार्ग",
    },
  },
});
