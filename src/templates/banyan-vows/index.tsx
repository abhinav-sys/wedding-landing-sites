"use client";

import { createSceneModule } from "@/templates/kit/createSceneModule";

const mod = createSceneModule({
  themeId: "banyan-vows",
  load: () => import("./scene").then((m) => m.startBanyan),
  eyebrow: { en: "Under the old banyan", hi: "पुराने वट के नीचे" },
  openLabel: { en: "Tie the first ribbon", hi: "पहली मन्नत बाँधें" },
  nextLabel: { en: "Walk around", hi: "आगे चलें" },
  colors: {
    ink: "#f6ecd2", night: "#0d2016", accent: "#f2b84b", onAccent: "#241503",
    fallback: "linear-gradient(#0b1a14,#1f4434,#6b4a26)",
  },
});

export const { id, meta, Render } = mod;
export default mod;
