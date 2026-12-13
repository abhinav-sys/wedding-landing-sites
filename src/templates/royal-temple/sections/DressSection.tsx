"use client";

import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";
import { PaperGrain } from "@/components/royal-temple/PaperGrain";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";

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
      className="rt-sec relative"
      style={{ background: "linear-gradient(180deg,#F6EEDB,#FBE3DC)" }}
    >
      <PaperGrain />
      <div className="rt-container relative z-[1]">
        <div className="rt-head" data-reveal>
          <p className="rt-hindi text-[var(--kt-gold-text)]">{t("rt.dress.hi")}</p>
          <p className="rt-eyebrow text-[var(--kt-maroon)]">{t("rt.dress.eyebrow")}</p>
          <h2 className="rt-h2">{t("rt.dress.title")}</h2>
          <p className="rt-body mx-auto">{t("rt.dress.body")}</p>
          <OrnamentDivider className="mt-5" />
        </div>
        <div className="grid gap-[var(--rt-card-gap)] md:grid-cols-2 xl:grid-cols-3">
          {rows.map((event) => (
            <article
              key={event.id}
              data-reveal
              className="rt-card relative overflow-hidden"
              style={{ borderRadius: 20, paddingLeft: "calc(var(--rt-card-pad) + 6px)" }}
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
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="currentColor"
                className="pointer-events-none absolute right-4 top-4 h-6 w-6 text-[var(--kt-gold-text)] opacity-80"
              >
                <path d="M12 3.2c.5 1.1 1.4 1.9 2.4 2.2-.9.4-1.6 1.1-2 2-.4-.9-1.1-1.6-2-2 1-.3 1.9-1.1 2.4-2.2Z" />
                <path d="M8.2 9.2c1.1-.7 2.4-1.1 3.8-1.1s2.7.4 3.8 1.1c.6 2.2.2 4.4-1.1 6.1-.7.9-1.6 1.6-2.7 2v2.5h-2v-2.5c-1.1-.4-2-1.1-2.7-2-1.3-1.7-1.7-3.9-1.1-6.1Z" />
                <ellipse cx="12" cy="9.4" rx="5.2" ry="1.3" opacity="0.85" />
              </svg>
              <h3 className="rt-h3 pr-8">{event.name}</h3>
              <p className="rt-eyebrow mt-1">{event.date}</p>
              {event.dressCode && (
                <p className="rt-body mt-3 text-[var(--kt-ink)]">{event.dressCode}</p>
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
                <p className="rt-caption mt-3 text-[var(--kt-muted)]">
                  {t("rt.dress.avoid")} {event.dressAvoid}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
