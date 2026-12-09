"use client";

import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";
import { PaperGrain } from "@/components/royal-temple/PaperGrain";

export function DressSection() {
  const { wedding, t } = useInvite();
  const ref = useReveal<HTMLElement>({ childSelector: "[data-reveal]" });
  const rows = (wedding.data.events || []).filter(
    (e) => e.dressCode || (e.dressPalette && e.dressPalette.length),
  );
  if (!rows.length) return null;

  return (
    <section
      ref={ref}
      data-section="dress"
      className="relative px-4 py-10 sm:py-16"
      style={{ background: "#F6EEDB" }}
    >
      <PaperGrain />
      <div className="relative z-[1] text-center" data-reveal>
        <p className="rt-hindi text-[14px] text-[var(--kt-gold-text)]">{t("rt.dress.hi")}</p>
        <p className="rt-eyebrow mt-1 text-[var(--kt-maroon)]">{t("rt.dress.eyebrow")}</p>
        <h2 className="rt-h2 mt-3">{t("rt.dress.title")}</h2>
        <p className="rt-body mx-auto mt-3">{t("rt.dress.body")}</p>
      </div>
      <div className="relative z-[1] mx-auto mt-10 flex max-w-[1200px] flex-col gap-4 xl:grid xl:grid-cols-3">
        {rows.map((event) => (
          <article
            key={event.id}
            data-reveal
            className="rt-card relative overflow-hidden pl-5"
            style={{ borderRadius: 20 }}
          >
            <span
              aria-hidden
              className="absolute bottom-0 left-0 top-0 w-1.5"
              style={{
                background:
                  event.accent === "haldi"
                    ? "var(--kt-acc-haldi)"
                    : event.accent === "mehendi"
                      ? "var(--kt-acc-mehendi)"
                      : event.accent === "sangeet"
                        ? "var(--kt-acc-sangeet)"
                        : event.accent === "reception"
                          ? "var(--kt-acc-reception)"
                          : "var(--kt-acc-pheras)",
              }}
            />
            <h3
              className="text-[24px] font-semibold text-[var(--kt-maroon-deep)]"
              style={{ fontFamily: "var(--font-cormorant), serif" }}
            >
              {event.name}
            </h3>
            <p className="rt-eyebrow mt-1">{event.date}</p>
            {event.dressCode && (
              <p className="mt-3 text-[15px] text-[var(--kt-ink)]">{event.dressCode}</p>
            )}
            {event.dressPalette && event.dressPalette.length > 0 && (
              <div className="mt-3 flex gap-2">
                {event.dressPalette.map((sw) => (
                  <span
                    key={sw.hex}
                    role="img"
                    title={sw.name}
                    aria-label={sw.name}
                    className="h-7 w-7 rounded-full border-[1.5px] border-[#B8801A] xl:h-8 xl:w-8"
                    style={{
                      background: sw.hex,
                      boxShadow: "inset 0 1px 3px rgba(0,0,0,.15)",
                    }}
                  />
                ))}
              </div>
            )}
            {event.dressAvoid && (
              <p className="mt-3 text-[13px] text-[var(--kt-muted)]">
                {t("rt.dress.avoid")} {event.dressAvoid}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
