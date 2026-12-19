"use client";

import { createSceneModule } from "@/templates/kit/createSceneModule";

const mod = createSceneModule({
  themeId: "deepotsav-ghat",
  load: () => import("./ghatScene").then((m) => m.startGhatScene),
  eyebrow: { en: "A deepotsav for", hi: "दीपोत्सव" },
  openLabel: { en: "Light the first lamp", hi: "पहला दीप जलाएँ" },
  nextLabel: { en: "Drift on", hi: "आगे बहें" },
  colors: {
    ink: "#fff1d6", night: "#06222b", accent: "#ffb01f", onAccent: "#2b1405",
    fallback: "linear-gradient(#06222b,#a2506a,#3a2035)",
  },
});

export const { id, meta, Render } = mod;
export default mod;
