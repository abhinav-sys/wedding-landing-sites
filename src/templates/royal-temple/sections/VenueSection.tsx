"use client";

import { useMemo, useState } from "react";
import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";
import { whatsappLink } from "@/lib/utils";

export function VenueSection() {
  const { wedding, t } = useInvite();
  const ref = useReveal<HTMLElement>();
  const data = wedding.data;
  const venues = useMemo(() => {
    const map = new Map<string, { name: string; address: string; mapLink?: string; embed?: string }>();
    if (data.venueName) {
      map.set(data.venueName, {
        name: data.venueName,
        address: data.venueAddress || "",
        mapLink: data.mapLink,
        embed: data.mapEmbedUrl,
      });
    }
    for (const ev of data.events || []) {
      if (!ev.venue) continue;
      if (!map.has(ev.venue)) {
        map.set(ev.venue, {
          name: ev.venue,
          address: data.venueAddress || "",
          mapLink: ev.mapLink || data.mapLink,
          embed: data.mapEmbedUrl,
        });
      }
    }
    return Array.from(map.values()).slice(0, 4);
  }, [data]);

  const [tab, setTab] = useState(0);
  const [mapOn, setMapOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const active = venues[tab];
  const know = data.thingsToKnow || [];
  const travel = data.travel || [];

  if (!venues.length) return null;

  return (
    <section
      ref={ref}
      data-section="venue"
      className="px-4 pb-20 pt-10 sm:pb-24 sm:pt-16"
      style={{ background: "#FFF6E5" }}
    >
      <div className="mx-auto max-w-[342px] text-center xl:max-w-[1200px] xl:px-20 xl:text-left">
        <p className="rt-hindi text-[14px] text-[var(--kt-gold-text)]">{t("rt.venue.hi")}</p>
        <p className="rt-eyebrow mt-1 text-[var(--kt-maroon)]">{t("rt.venue.eyebrow")}</p>
        <h2 className="rt-h2 mt-3">{t("rt.venue.title")}</h2>
      </div>

      {venues.length > 1 && (
        <div className="mx-auto mt-6 flex max-w-[358px] flex-wrap justify-center gap-2 xl:max-w-[1200px] xl:justify-start xl:px-20">
          {venues.map((v, i) => (
            <button
              key={v.name}
              type="button"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 text-sm font-semibold"
              style={{
                background:
                  i === tab ? "linear-gradient(180deg,#7A1F2B,#4A0E1E)" : "transparent",
                color: i === tab ? "#FFF2D6" : "#7A1F2B",
                border: "1.5px solid #7A1F2B",
              }}
              onClick={() => {
                setTab(i);
                setMapOn(false);
              }}
            >
              {v.name.split(",")[0]}
            </button>
          ))}
        </div>
      )}

      <div className="mx-auto mt-6 max-w-[342px] xl:grid xl:max-w-[1200px] xl:grid-cols-2 xl:gap-10 xl:px-20">
        <div
          className="relative overflow-hidden rounded-[20px] border-2 border-[#B8801A] xl:h-[420px]"
          style={{ height: 220 }}
        >
          {mapOn && active?.embed ? (
            <iframe
              title={`${active.name} map`}
              src={active.embed}
              loading="lazy"
              className="h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              className="flex h-full w-full flex-col items-center justify-center bg-[var(--kt-parchment)]"
              onClick={() => setMapOn(true)}
              style={{
                backgroundImage:
                  "linear-gradient(#e8dcc8 1px, transparent 1px), linear-gradient(90deg, #e8dcc8 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            >
              <span className="mb-2 text-3xl" aria-hidden>
                📍
              </span>
              <span className="text-[15px] font-medium text-[var(--kt-maroon-deep)]">
                {t("rt.venue.loadMap")}
              </span>
            </button>
          )}
        </div>

        <div className="mt-5 text-center xl:mt-0 xl:text-left">
          <h3
            className="text-[24px] font-semibold text-[var(--kt-maroon-deep)]"
            style={{ fontFamily: "var(--font-cormorant), serif" }}
          >
            {active?.name}
          </h3>
          <p className="mt-2 text-[15px] text-[var(--kt-muted)]">{active?.address}</p>
          <button
            type="button"
            className="mt-2 inline-flex min-h-[44px] items-center justify-center whitespace-nowrap px-2 text-sm text-[var(--kt-maroon)] underline xl:px-0"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  `${active?.name || ""}, ${active?.address || ""}`,
                );
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1200);
              } catch {
                /* ignore */
              }
            }}
          >
            {copied ? t("rt.venue.copied") : t("rt.venue.copy")}
          </button>
          <div className="mt-4 flex flex-wrap justify-center gap-2 xl:justify-start">
            {active?.mapLink && (
              <a href={active.mapLink} target="_blank" rel="noreferrer" className="rt-pill-primary whitespace-nowrap">
                {t("rt.venue.maps")}
              </a>
            )}
            {active?.mapLink && (
              <a
                href={whatsappLink(
                  "",
                  `Venue: ${active.name} ${active.mapLink}`,
                )}
                className="rt-pill-secondary whitespace-nowrap"
              >
                {t("rt.venue.whatsapp")}
              </a>
            )}
          </div>

          {(travel.length > 0 || know.length > 0) && (
            <ul className="mt-8 grid grid-cols-2 gap-3">
              {[...travel, ...know].slice(0, 4).map((item) => (
                <li key={item.id} className="rounded-2xl border border-[rgba(184,128,26,.3)] bg-[#FFF8EA] p-3.5 text-center xl:text-left">
                  <p className="text-[14px] font-semibold text-[var(--kt-maroon-deep)] xl:text-[15px]">{item.title}</p>
                  <p className="mt-1 text-[13px] text-[var(--kt-muted)] xl:text-[14px]">{item.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
