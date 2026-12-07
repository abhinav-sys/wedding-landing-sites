import { notFound } from "next/navigation";
import { FoilText } from "@/components/royal-temple/FoilText";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";
import { PaperGrain } from "@/components/royal-temple/PaperGrain";
import { THEMES } from "@/lib/themes";

export const dynamic = "force-dynamic";

export default function TypeSpecimenPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const theme = THEMES["royal-temple"];

  return (
    <main
      className="theme-royal-temple relative min-h-screen px-6 py-16 sm:px-10"
      style={{ background: theme.ivory, color: theme.brown }}
    >
      <PaperGrain />
      <div className="relative z-10 mx-auto max-w-3xl space-y-14">
        <header className="space-y-4 text-center">
          <p className="rt-eyebrow">Royal Temple · Type specimen</p>
          <OrnamentDivider glyph="kalash" />
          <h1 className="rt-title">Typography, colour & gold</h1>
          <p className="rt-body mx-auto max-w-xl opacity-90">
            Dev-only page for P4. Body is Jost 300 at 1rem / 1.65 in maroon ink on ivory —
            never pure black. Contrast target AA for body text.
          </p>
        </header>

        <section className="space-y-4">
          <p className="rt-eyebrow">Names · Cormorant Garamond 500</p>
          <p className="rt-name">Arjun</p>
          <p className="rt-script text-[clamp(2rem,5vw,3.25rem)]">weds</p>
          <p className="rt-name">Meera</p>
          <OrnamentDivider />
        </section>

        <section className="space-y-3">
          <p className="rt-eyebrow">Section title · weight 500</p>
          <h2 className="rt-title">The Celebrations</h2>
          <FoilText as="h2" className="rt-title">
            Foil sweep on enter
          </FoilText>
        </section>

        <section className="space-y-3">
          <p className="rt-eyebrow">Hindi · Tiro Devanagari</p>
          <p className="rt-hindi text-2xl" style={{ color: theme.highlightGold }}>
            ॥ श्री गणेशाय नमः ॥
          </p>
          <p className="rt-hindi text-xl">
            आप को सादर आमंत्रण — You are warmly invited
          </p>
        </section>

        <section className="space-y-3">
          <p className="rt-eyebrow">Script connectors · Pinyon</p>
          <p className="rt-script text-4xl">and · &amp; · weds</p>
        </section>

        <section className="space-y-4">
          <p className="rt-eyebrow">Palette tokens</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Ivory", theme.ivory],
              ["Parchment", theme.parchment ?? theme.accentSoft],
              ["Maroon ink", theme.brown],
              ["Deep maroon", theme.deepMaroon ?? theme.cta],
              ["Saffron", theme.terracotta],
              ["Antique gold", theme.gold],
              ["Highlight gold", theme.highlightGold ?? theme.gold],
              ["Leaf", theme.green],
            ].map(([label, hex]) => (
              <li
                key={label}
                className="overflow-hidden border"
                style={{ borderColor: `${theme.gold}55` }}
              >
                <div className="h-16" style={{ background: hex }} />
                <div className="rt-body px-2 py-2 text-xs">
                  <div className="font-normal">{label}</div>
                  <div className="opacity-70">{hex}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="space-y-4 border p-6"
          style={{
            background: theme.parchment,
            borderColor: `${theme.gold}66`,
          }}
        >
          <p className="rt-eyebrow">Parchment panel + grain</p>
          <p className="rt-body">
            Paper grain sits as a fixed 6% multiply overlay on ivory pages. Gold foil texture
            overlays `.foil` headings at 25% via mix-blend-mode overlay.
          </p>
          <OrnamentDivider glyph="lotus" />
          <p className="foil rt-title relative inline-block">Static foil sample</p>
        </section>
      </div>
    </main>
  );
}
