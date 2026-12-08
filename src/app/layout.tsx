import type { Metadata } from "next";
import {
  Cinzel,
  Cinzel_Decorative,
  Cormorant_Garamond,
  Great_Vibes,
  Jost,
  Lora,
  Marcellus_SC,
  Montserrat,
  Pinyon_Script,
  Playfair_Display,
  Tiro_Devanagari_Hindi,
} from "next/font/google";
import "./globals.css";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
  preload: false,
});

const cinzelDecorative = Cinzel_Decorative({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
  preload: false,
});

const cinzelLabel = Cinzel({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-cinzel-label",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
  preload: false,
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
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
});

const tiro = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["devanagari", "latin"],
  variable: "--font-tiro",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Kalash · कलश — Premium Indian Wedding Invitations",
    template: "%s · Kalash",
  },
  description:
    "Kalash (कलश) — elegant digital wedding invitations for Indian celebrations. Templates, RSVP, and WhatsApp-ready sharing from ₹999.",
  keywords: [
    "Indian wedding invitation",
    "digital wedding card",
    "Kalash",
    "कलश",
    "online wedding website",
    "RSVP",
  ],
  openGraph: {
    title: "Kalash · कलश",
    description:
      "Premium Indian wedding invitation websites — live in minutes, from ₹999.",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${greatVibes.variable} ${cinzelDecorative.variable} ${cinzelLabel.variable} ${playfair.variable} ${cormorant.variable} ${lora.variable} ${montserrat.variable} ${pinyon.variable} ${marcellusSc.variable} ${jost.variable} ${tiro.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
