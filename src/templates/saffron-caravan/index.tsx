"use client";

import { createSceneModule } from "@/templates/kit/createSceneModule";

const mod = createSceneModule({
  themeId: "saffron-caravan",
  load: () => import("./scene").then((m) => m.startCaravan),
  eyebrow: { en: "The caravan is leaving for", hi: "कारवाँ चला" },
  openLabel: { en: "Part the tent", hi: "तंबू खोलें" },
  nextLabel: { en: "Ride on", hi: "आगे चलें" },
  colors: {
    ink: "#fff0d8", night: "#1a1440", accent: "#f59b2e", onAccent: "#2a1202",
    fallback: "linear-gradient(#10133a,#3b2a66,#a3481f)",
  },
});

export const { id, meta, Render } = mod;
export default mod;
