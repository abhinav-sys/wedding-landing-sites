"use client";

import { createSceneModule } from "@/templates/kit/createSceneModule";

const mod = createSceneModule({
  themeId: "monsoon-courtyard",
  load: () => import("./scene").then((m) => m.startCourtyard),
  eyebrow: { en: "With the first rains", hi: "पहली बारिश के साथ" },
  openLabel: { en: "Call the rain", hi: "बारिश बुलाएँ" },
  nextLabel: { en: "Next veranda", hi: "अगला बरामदा" },
  colors: {
    ink: "#eef7f8", night: "#132a32", accent: "#e8b75a", onAccent: "#231604",
    fallback: "linear-gradient(#2b3d48,#5f7c87,#33484f)",
  },
});

export const { id, meta, Render } = mod;
export default mod;
