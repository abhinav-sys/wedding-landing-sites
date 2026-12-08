import Image from "next/image";
import { ArrowRight, Check, ExternalLink, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { PRICE_INR } from "@/lib/utils";
import type { TemplateMeta } from "@/templates/types";

const ROYAL_FEATURES = [
  "5 hand-illustrated, scroll-animated scenes",
  "Bilingual Hindi (Devanagari) & English toggle",
  "Event-wise RSVP for Haldi, Sangeet, Pheras & Reception",
  "Personalised WhatsApp links with guest names",
  "Interactive venue map & travel logistics",
  "Optional background shehnai audio with mute toggle",
];

const PALETTE = [
  { name: "Royal Maroon", hex: "#4A0E1E" },
  { name: "Temple Crimson", hex: "#7A1F2B" },
  { name: "Antique Gold", hex: "#B8801A" },
  { name: "Warm Ivory", hex: "#FFF6E5" },
];

export function TemplatesGallery({ templates }: { templates: TemplateMeta[] }) {
  const tpl = templates[0];
  if (!tpl) return null;

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="product-container">
        <Card variant="elevated" padding="none" className="overflow-hidden">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            {/* Left: Desktop + Phone device mockup */}
            <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[var(--p-surface-subtle)] p-6 sm:p-10 lg:min-h-[540px]">
              {/* Desktop browser mockup */}
              <div className="relative w-full max-w-[540px] overflow-hidden rounded-[var(--p-r-md)] border border-[var(--p-border-strong)] bg-white shadow-[var(--p-shadow-md)]">
                <div className="flex items-center gap-1.5 border-b border-[var(--p-border)] bg-[var(--p-surface-subtle)] px-3.5 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                  <span className="ml-2 rounded-md bg-white px-2.5 py-0.5 text-[11px] text-[var(--p-muted)]">
                    kalash.site/w/vihaan-ananya
                  </span>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FFF6E5]">
                  <Image
                    src="/templates/royal-temple/scenes/s2-approach-2560w.webp"
                    alt="Royal Temple desktop view showing the temple courtyard"
                    width={1080}
                    height={675}
                    priority
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 top-5 text-center">
                    <span className="inline-block rounded-full bg-[#FFF6E5]/90 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7A1F2B]">
                      Vihaan &amp; Ananya
                    </span>
                  </div>
                </div>
              </div>

              {/* Overlapping mobile phone mockup */}
              <div className="absolute bottom-5 right-5 z-10 hidden w-[168px] overflow-hidden rounded-[26px] border-[5px] border-[#1C1917] bg-[#1C1917] shadow-[var(--p-shadow-lg)] sm:block lg:bottom-8 lg:right-8 lg:w-[190px]">
                <div className="aspect-[9/16] w-full overflow-hidden rounded-[20px] bg-[#FFF6E5]">
                  <Image
                    src="/templates/royal-temple/scenes/s1-sky-m-1080w.webp"
                    alt="Royal Temple mobile view showing dawn temple arrival"
                    width={380}
                    height={675}
                    priority
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Right: Details, feature list, CTAs */}
            <div className="flex flex-col justify-between p-6 sm:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="gold">
                    <Sparkles className="h-3 w-3" aria-hidden />
                    Signature Edition
                  </Badge>
                  <Badge tone="neutral">Hindi + English</Badge>
                </div>

                <h2 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[var(--p-ink)] sm:text-4xl">
                  {tpl.name}
                </h2>
                <p className="mt-2 text-base leading-relaxed text-[var(--p-muted)]">
                  {tpl.blurb} Built for multi-day Indian celebrations — try it with your own names
                  and events in minutes.
                </p>

                <ul className="mt-6 space-y-2.5">
                  {ROYAL_FEATURES.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-[var(--p-ink-secondary)]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--p-accent)]"
                        aria-hidden
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-[var(--p-border)] pt-5">
                  <p className="text-xs font-medium text-[var(--p-muted)]">Invite colour palette</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    {PALETTE.map((swatch) => (
                      <div key={swatch.name} className="flex items-center gap-1.5">
                        <span
                          className="h-5 w-5 rounded-full border border-black/15"
                          style={{ backgroundColor: swatch.hex }}
                          aria-hidden
                        />
                        <span className="text-xs text-[var(--p-muted)]">{swatch.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-[var(--p-border)] pt-6">
                <div className="mb-4 flex items-baseline justify-between">
                  <span className="text-sm text-[var(--p-muted)]">One-time publish fee</span>
                  <span className="font-serif text-3xl font-semibold text-[var(--p-ink)]">
                    ₹{PRICE_INR}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button
                    href={`/login?template=${tpl.id}`}
                    variant="primary"
                    size="lg"
                    className="flex-1"
                  >
                    Create yours
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button href={`/demo/${tpl.id}`} variant="secondary" size="lg">
                    Preview live
                    <ExternalLink className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
