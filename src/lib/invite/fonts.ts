import {
  Cinzel,
  Cormorant_Garamond,
  Jost,
  Marcellus_SC,
  Pinyon_Script,
  Tiro_Devanagari_Hindi,
} from "next/font/google";

const cinzelLabel = Cinzel({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-cinzel-label",
  display: "swap",
  preload: false,
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});

const pinyon = Pinyon_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pinyon",
  display: "swap",
  preload: false,
});

const marcellusSc = Marcellus_SC({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-marcellus-sc",
  display: "swap",
  preload: false,
});

const jost = Jost({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
  preload: false,
});

const tiro = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["devanagari", "latin"],
  variable: "--font-tiro",
  display: "swap",
  preload: false,
});

export const inviteFontClassName = [
  cinzelLabel.variable,
  cormorant.variable,
  pinyon.variable,
  marcellusSc.variable,
  jost.variable,
  tiro.variable,
].join(" ");
