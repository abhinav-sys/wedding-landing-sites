"use client";

import { createSceneModule } from "@/templates/kit/createSceneModule";

const mod = createSceneModule({
  themeId: "sheesh-mahal",
  load: () => import("./scene").then((m) => m.startSheeshMahal),
  eyebrow: { en: "In the palace of mirrors", hi: "शीश महल में" },
  openLabel: { en: "Open the palace doors", hi: "महल के द्वार खोलें" },
  nextLabel: { en: "Next chamber", hi: "अगला कक्ष" },
  photos: true,
  colors: {
    ink: "#fbf1de", night: "#1c0b22", accent: "#e8c36a", onAccent: "#2a1406",
    fallback: "linear-gradient(#12061a,#3a1140,#7a3a22)",
  },
});

export const { id, meta, Render } = mod;
export default mod;
