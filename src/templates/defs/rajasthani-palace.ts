import { FONT_TEMPLE, makeDef, premiumArt } from "@/templates/defs/_factory";

export const rajasthaniPalaceDef = makeDef({
  meta: {
    id: "rajasthani-palace",
    name: "Rajasthani Palace",
    hindiName: "राजस्थानी महल",
    blurb: "Jharokha windows, pink-stone haveli arches, and desert-sunset romance.",
    religion: "hindu-north",
    priceTierInr: 1499,
    tier: "royal",
    status: "preview",
    listed: true,
    supportsHindi: true,
    previewCard: "/templates/rajasthani-palace/scenes/hero-m-576w.webp",
    accent: "#8B3A1A",
    previewGradient: "from-[#FDF8F3] via-[#F0D7C4] to-[#8B3A1A]",
  },
  skin: {
    colors: {
      bg: "#FDF8F3",
      paper: "#F7E8DC",
      ink: "#3A1F14",
      muted: "#7A5344",
      accent: "#8B3A1A",
      accentSoft: "#C45C26",
      gold: "#C99A3B",
      goldLight: "#F2C45A",
      onDark: "#FDF8F3",
      onDarkMuted: "#F0D7C4",
      rose: "#C9607A",
      plum: "#6B2D3C",
    },
    fonts: FONT_TEMPLE,
    eventAccents: {
      haldi: "linear-gradient(160deg, #f2c45a, #d9891f)",
      mehendi: "linear-gradient(160deg, #c45c26, #8b3a1a)",
      sangeet: "linear-gradient(160deg, #9b3d55, #6b2d3c)",
      pheras: "linear-gradient(160deg, #b85a2a, #5c2410)",
      reception: "linear-gradient(160deg, #c99a3b, #8b3a1a)",
    },
  },
  opening: { kind: "image-doors" },
  frame: "jharokha",
  layout: { hero: "full-bleed", events: "cards" },
  art: premiumArt("rajasthani-palace"),
  shloka: {
    en: "May every path of this union be blessed.",
    hi: "इस मिलन का हर मार्ग आशीर्वाद से भरा हो।",
  },
  messageOverrides: {
    en: {
      "kn.gate.cta": "Open the jharokha",
      "kn.gate.greet": "A desert palace awaits your blessing",
      "kn.story.title": "A haveli romance",
    },
    hi: {
      "kn.gate.cta": "झरोखा खोलें",
      "kn.gate.greet": "एक मरुस्थली महल आपका इंतज़ार कर रहा है",
      "kn.story.title": "हवेली की प्रेम कहानी",
    },
  },
});
