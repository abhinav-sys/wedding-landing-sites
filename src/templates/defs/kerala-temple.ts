import { FONT_TEMPLE, makeDef, premiumArt } from "@/templates/defs/_factory";

export const keralaTempleDef = makeDef({
  meta: {
    id: "kerala-temple",
    name: "Kerala Temple",
    hindiName: "केरल मंदिर",
    blurb: "Deep green and kasavu gold, brass nilavilakku glow, Kerala mural calm.",
    religion: "hindu-south",
    priceTierInr: 1499,
    tier: "royal",
    status: "preview",
    listed: true,
    supportsHindi: true,
    previewCard: "/templates/kerala-temple/scenes/hero-m-576w.webp",
    accent: "#1F4D3A",
    previewGradient: "from-[#FBF8F2] via-[#E6D7B8] to-[#1F4D3A]",
  },
  skin: {
    colors: {
      bg: "#FBF8F2",
      paper: "#F3EBDA",
      ink: "#1F2A22",
      muted: "#5C6B60",
      accent: "#1F4D3A",
      accentSoft: "#3E6B58",
      gold: "#C9A227",
      goldLight: "#F0D98C",
      onDark: "#FBF8F2",
      onDarkMuted: "#E6D7B8",
    },
    fonts: FONT_TEMPLE,
    eventAccents: {
      haldi: "linear-gradient(160deg, #f0d98c, #c9a227)",
      mehendi: "linear-gradient(160deg, #3e6b58, #1f4d3a)",
      sangeet: "linear-gradient(160deg, #8b4513, #5c2e0e)",
      pheras: "linear-gradient(160deg, #c9a227, #1f4d3a)",
      reception: "linear-gradient(160deg, #e6d7b8, #8b4513)",
    },
  },
  opening: { kind: "image-doors" },
  frame: "scallop",
  layout: { hero: "full-bleed", events: "cards" },
  art: premiumArt("kerala-temple"),
  shloka: {
    en: "May the lamp of this home stay lit.",
    hi: "इस घर का दीप सदा जलता रहे।",
  },
  messageOverrides: {
    en: {
      "kn.gate.cta": "Light the lamp",
      "kn.gate.greet": "A temple courtyard awaits your blessing",
      "kn.story.title": "Under the coconut palms",
    },
    hi: {
      "kn.gate.cta": "दीप जलाएँ",
      "kn.gate.greet": "एक मंदिर आँगन आपका आशीर्वाद चाहता है",
      "kn.story.title": "नारियल के पेड़ों के नीचे",
    },
  },
});
