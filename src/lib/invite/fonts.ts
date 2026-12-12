import {
  Cinzel,
  Cormorant_Garamond,
  Great_Vibes,
  Jost,
  Lora,
  Marcellus_SC,
  Pinyon_Script,
  Playfair_Display,
  Tiro_Devanagari_Hindi,
} from "next/font/google";

/* Peacock Garden: Playfair (display) · Great Vibes (script) · Lora (body). */
const playfair = Playfair_Display({
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
  preload: false,
});

const lora = Lora({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
  preload: false,
});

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
  playfair.variable,
  greatVibes.variable,
  lora.variable,
].join(" ");
