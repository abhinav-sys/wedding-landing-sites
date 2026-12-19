import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Kalash — Premium Indian Wedding Invitations",
    template: "%s · Kalash",
  },
  description:
    "Kalash — elegant digital wedding invitations for Indian celebrations. Build & edit free; pay from ₹299 (GST included) only to publish. Site stays live for 1 year.",
  keywords: [
    "Indian wedding invitation",
    "digital wedding card",
    "Kalash",
    "online wedding website",
    "RSVP",
  ],
  openGraph: {
    title: "Kalash",
    description:
      "Premium Indian wedding invitation websites — build free, publish from ₹299 (GST included).",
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
      <body className={`${inter.variable} ${fraunces.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
