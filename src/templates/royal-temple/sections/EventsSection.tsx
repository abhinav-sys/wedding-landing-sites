"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useCalendar, useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";
import { formatEventsSummary } from "@/lib/utils";
import type { WeddingEvent } from "@/lib/schema";
import { royalTempleConfig } from "@/templates/royal-temple/template.config";

const ACCENTS: Record<string, string> = {
  haldi: "var(--kt-acc-haldi)",
  mehendi: "var(--kt-acc-mehendi)",
  mehndi: "var(--kt-acc-mehendi)",
  sangeet: "var(--kt-acc-sangeet)",
  pheras: "var(--kt-acc-pheras)",
  reception: "var(--kt-acc-reception)",
};

function resolveEventArt(event: WeddingEvent) {
  const key = (event.accent || event.name).toLowerCase();
  const map = royalTempleConfig.eventArt;
  if (key.includes("haldi")) return map.haldi;
  if (key.includes("mehendi") || key.includes("mehndi")) return map.mehendi;
  if (key.includes("sangeet")) return map.sangeet;
  if (key.includes("baraat")) return map.baraat;
  if (key.includes("reception")) return map.reception;
  return map.phere;
}

function accentFor(event: WeddingEvent, i: number) {
  const key = (event.accent || event.name).toLowerCase();
  for (const [k, v] of Object.entries(ACCENTS)) {
    if (key.includes(k)) return v;
  }
  return Object.values(ACCENTS)[i % 5];
}

function isFeatured(event: WeddingEvent) {
  if (event.featured) return true;
  return /phere|vivah|wedding|nikah|anand/i.test(event.name);
}

function chipParts(iso: string, lang: "en" | "hi" = "en") {
  try {
    const d = new Date(iso.includes("T") ? iso : `${iso}T12:00:00`);
    const locale = lang === "hi" ? "hi-IN" : "en-IN";
    return {
      weekday: d.toLocaleDateString(locale, { weekday: "short" }).toUpperCase(),
      day: String(d.getDate()),
      month: d.toLocaleDateString(locale, { month: "short" }).toUpperCase(),
      datetime: iso,
    };
  } catch {
    return { weekday: "", day: "", month: "", datetime: iso };
  }
}

export function EventsSection() {
  const { wedding, t, lang } = useInvite();
  const calendar = useCalendar();
  const ref = useReveal<HTMLElement>({ childSelector: "[data-reveal]" });
  const events = useMemo(() => wedding.data.events || [], [wedding.data.events]);
  const [openCal, setOpenCal] = useState<string | null>(null);

  const range = useMemo(() => {
    if (!events.length) return "";
    return formatEventsSummary(events, wedding.data.weddingDate, lang);
  }, [events, lang, wedding.data.weddingDate]);

  if (!events.length) return null;

  return (
    <section
      ref={ref}
      data-section="events"
      className="rt-sec relative"
      style={{ background: "linear-gradient(180deg,#F9DCC6,#FBE3DC)" }}
    >
      <div
        className="relative flex min-h-[280px] flex-col items-center justify-end pb-8 pt-16 text-center"
        style={{
          background:
            "linear-gradient(180deg, rgba(249,220,198,.2), #F9DCC6), url(/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.avif) center/cover",
        }}
        data-reveal
      >
        <div className="rt-container--narrow">
          <div className="rt-head mb-0">
            <p className="rt-eyebrow text-[var(--kt-maroon)]">{t("rt.events.eyebrow")}</p>
            <h2 className="rt-h2">{t("rt.events.title")}</h2>
            <p className="rt-lead text-[var(--kt-maroon-deep)]">{range}</p>
          </div>
        </div>
      </div>

      <div className="rt-container grid gap-[var(--rt-card-gap)] pt-6 md:grid-cols-2 xl:grid-cols-3">
        {events.map((event, i) => {
          const featured = isFeatured(event);
          const chip = chipParts(event.date, lang);
          const links = calendar.eventLinks(event.id);
          const map = event.mapLink || wedding.data.mapLink;
          const darkChip = !/haldi/i.test(event.accent || event.name);
          const art = resolveEventArt(event);
          return (
            <article
              key={event.id}
              data-reveal
              aria-labelledby={`ev-${event.id}`}
              className={`rt-card overflow-hidden p-0 ${featured ? "md:col-span-2 xl:col-span-3" : ""}`}
            >
              <div
                className={
                  featured
                    ? "relative h-[180px] overflow-hidden xl:float-left xl:h-full xl:min-h-[280px] xl:w-[45%]"
                    : "relative h-[168px] overflow-hidden border-b border-[rgba(184,128,26,0.28)]"
                }
              >
                <Image
                  src={art.src}
                  alt={art.alt}
                  width={560}
                  height={360}
                  unoptimized
                  loading="lazy"
                  className="h-full w-full object-cover"
                  sizes={featured ? "(max-width:768px) 100vw, 480px" : "(max-width:768px) 100vw, 380px"}
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(28,12,14,0.06) 38%, rgba(28,12,14,0.8) 100%)",
                  }}
                />
                {featured && (
                  <span
                    className="rt-label absolute left-3 top-3 rounded-full px-3 py-1 text-[#F2C45A]"
                    style={{ background: "var(--kt-maroon)" }}
                  >
                    {t("rt.events.featured")}
                  </span>
                )}
              </div>
              <div className="flex gap-4 p-[var(--rt-card-pad)]">
                <time
                  dateTime={chip.datetime}
                  className="flex h-[94px] w-[76px] shrink-0 flex-col items-center justify-center rounded-[20px] xl:h-[104px] xl:w-[82px]"
                  style={{
                    background: accentFor(event, i),
                    color: darkChip ? "#FFF2D6" : "#4A0E1E",
                  }}
                >
                  <span className="rt-label">{chip.weekday}</span>
                  <span
                    className="rt-h3 tabular-nums"
                    style={{ color: "inherit", fontVariantNumeric: "oldstyle-nums" }}
                  >
                    {chip.day}
                  </span>
                  <span className="rt-label">{chip.month}</span>
                </time>
                <div className="min-w-0 flex-1 text-left">
                  <p className="rt-eyebrow">{t("rt.events.day", { n: i + 1 })}</p>
                  <h3 id={`ev-${event.id}`} className="rt-h3">
                    {lang === "hi" && event.hindiName ? event.hindiName : event.name}
                  </h3>
                  {event.hindiName && lang !== "hi" && (
                    <p className="rt-hindi mt-1">{event.hindiName}</p>
                  )}
                  <p className="rt-body mt-2 flex items-center gap-2 font-medium text-[var(--kt-ink)]">
                    <span aria-hidden className="text-[var(--kt-gold-text)]">◷</span>
                    {event.time}
                  </p>
                  <p className="rt-caption mt-1 flex items-start gap-2 text-[var(--kt-muted)]">
                    <svg
                      aria-hidden
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="mt-0.5 shrink-0"
                    >
                      <path
                        d="M12 2c-4.1 0-7.4 3.3-7.4 7.4 0 5.5 7.4 12.6 7.4 12.6s7.4-7.1 7.4-12.6C19.4 5.3 16.1 2 12 2Z"
                        fill="var(--kt-maroon)"
                        stroke="var(--kt-gold-text)"
                        strokeWidth="1"
                      />
                      <circle cx="12" cy="9.4" r="3" fill="var(--kt-gold-light)" />
                    </svg>
                    {event.venue}
                  </p>
                  <div className="mt-3 flex flex-col gap-2 border-t border-[rgba(184,128,26,.25)] pt-3">
                    {map && (
                      <a
                        href={map}
                        target="_blank"
                        rel="noreferrer"
                        className="rt-pill-secondary min-h-[44px] w-full whitespace-nowrap text-center"
                      >
                        {t("rt.events.route")}
                      </a>
                    )}
                    <div className="relative w-full">
                      <button
                        type="button"
                        className="rt-pill-primary min-h-[44px] w-full whitespace-nowrap"
                        onClick={() => setOpenCal((v) => (v === event.id ? null : event.id))}
                      >
                        {t("rt.events.calendar")}
                      </button>
                      {openCal === event.id && (
                        <div className="absolute bottom-full left-0 z-10 mb-2 w-full rounded-2xl border border-[rgba(184,128,26,.35)] bg-[#FFF8EA] p-2 shadow-lg">
                          {links.google && (
                            <a className="block rounded-lg px-3 py-2 text-sm text-[var(--kt-maroon-deep)] hover:bg-[var(--kt-parchment)]" href={links.google} target="_blank" rel="noreferrer">
                              Google
                            </a>
                          )}
                          {links.outlook && (
                            <a className="block rounded-lg px-3 py-2 text-sm text-[var(--kt-maroon-deep)] hover:bg-[var(--kt-parchment)]" href={links.outlook} target="_blank" rel="noreferrer">
                              Outlook
                            </a>
                          )}
                          {links.ics && (
                            <a className="block rounded-lg px-3 py-2 text-sm text-[var(--kt-maroon-deep)] hover:bg-[var(--kt-parchment)]" href={links.ics}>
                              Apple .ics
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
