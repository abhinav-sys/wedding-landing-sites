import { FONT_CLASSIC, makeDef, premiumArt } from "@/templates/defs/_factory";

export const lotusPondDef = makeDef({
  meta: {
    id: "lotus-pond",
    name: "Lotus Pond",
    hindiName: "कमल सरोवर",
    blurb: "Pink water lilies, a quiet pavilion, soft mist over the pond at dusk.",
    religion: "hindu-north",
    priceTierInr: 1499,
    tier: "royal",
    status: "preview",
    listed: true,
    supportsHindi: true,
    previewCard: "/templates/lotus-pond/scenes/hero-m-576w.webp",
    accent: "#3E6B58",
    previewGradient: "from-[#F8FBFC] via-[#E5F2EE] to-[#3E6B58]",
  },
  skin: {
    colors: {
      bg: "#F8FBFC",
      paper: "#E5F2EE",
      ink: "#1E322C",
      muted: "#5A736A",
      accent: "#3E6B58",
      accentSoft: "#6A9B88",
      gold: "#C99A3B",
      goldLight: "#F0D98C",
      onDark: "#F8FBFC",
      onDarkMuted: "#E5F2EE",
      rose: "#D48C9A",
    },
    fonts: FONT_CLASSIC,
    eventAccents: {
      haldi: "linear-gradient(160deg, #f0d98c, #c99a3b)",
      mehendi: "linear-gradient(160deg, #6a9b88, #3e6b58)",
      sangeet: "linear-gradient(160deg, #d48c9a, #9b3d55)",
      pheras: "linear-gradient(160deg, #3e6b58, #1e322c)",
      reception: "linear-gradient(160deg, #e5f2ee, #d48c9a)",
    },
  },
  opening: { kind: "image-doors" },
  frame: "lotus",
  layout: { hero: "full-bleed", events: "cards" },
  art: premiumArt("lotus-pond"),
  shloka: {
    en: "May this union bloom like a lotus.",
    hi: "यह मिलन कमल की तरह खिले।",
  },
  messageOverrides: {
    en: {
      "kn.gate.cta": "Part the lotus curtains",
      "kn.gate.greet": "A lotus pond awaits your blessing",
      "kn.story.title": "Among the water lilies",
    },
    hi: {
      "kn.gate.cta": "कमल के पर्दे खोलें",
      "kn.gate.greet": "एक कमल सरोवर आपका आशीर्वाद चाहता है",
      "kn.story.title": "पानी के कमलों के बीच",
    },
  },
});
