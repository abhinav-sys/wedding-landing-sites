"use client";

import { useCalendar, useCountdown, useInvite } from "@/lib/invite";
import { formatWeddingDate } from "@/lib/utils";
import { ScratchSaveDate } from "@/templates/royal-temple/sections/ScratchSaveDate";

function pad(n: number | undefined) {
  if (n === undefined || n === null) return "--";
  return String(n).padStart(2, "0");
}

export function CountdownSection() {
  const { wedding, t, lang } = useInvite();
  const state = useCountdown(wedding.data.weddingDate);
  const calendar = useCalendar();
  const featured = wedding.data.events?.find((e) => e.featured) || wedding.data.events?.[0];
  const links = featured ? calendar.eventLinks(featured.id) : { google: "", outlook: "", ics: "" };

  const tiles = [
    { label: t("rt.days"), value: state.parts?.days },
    { label: t("rt.hours"), value: state.parts?.hours },
    { label: t("rt.minutes"), value: state.parts?.minutes },
    { label: t("rt.seconds"), value: state.parts?.seconds },
  ];

  if (!wedding.data.countdownEnabled) return null;

  return (
    <section
      data-section="countdown"
      className="kt-scallop-top rt-scallop-blush rt-sec relative text-center"
      style={{ background: "linear-gradient(180deg,#4A0E1E,#7A1F2B)" }}
    >
      <div className="rt-container--narrow">
        <div className="rt-head">
          <p className="rt-eyebrow text-[#F2C45A]">{t("rt.countdown.eyebrow")}</p>
          <h2 className="rt-h2" style={{ color: "#FFF2D6" }}>
            {state.phase === "live"
              ? t("rt.countdown.live")
              : state.phase === "after"
                ? t("rt.countdown.after")
                : t("rt.countdown.title")}
          </h2>
        </div>

        {state.phase === "before" && (
          <div className="mx-auto grid grid-cols-4 gap-[var(--rt-card-gap)]">
            {tiles.map((tile) => (
              <div
                key={tile.label}
                className="flex h-[108px] flex-col items-center justify-center rounded-[37px_37px_16px_16px] border border-[rgba(242,196,90,.55)] xl:h-[156px] xl:rounded-[52px_52px_20px_20px]"
                style={{ background: "rgba(255,242,214,.08)" }}
              >
                <span
                  className="rt-h2 tabular-nums"
                  style={{ color: "#F2C45A", fontVariantNumeric: "oldstyle-nums" }}
                  aria-hidden
                >
                  {pad(tile.value)}
                </span>
                <span className="rt-label mt-1.5 text-[rgba(255,242,214,.92)]">
                  {tile.label}
                </span>
              </div>
            ))}
          </div>
        )}
        <span className="kt-visually-hidden" aria-live="polite">
          {state.parts
            ? t("rt.countdown.aria", {
                days: state.parts.days,
                hours: state.parts.hours,
              })
            : ""}
        </span>

        <p className="rt-lead mx-auto mt-6 text-[#F2C45A]">
          {formatWeddingDate(wedding.data.weddingDate, lang)}
          {wedding.data.weddingTime ? (
            <>
              {" · "}
              <span className="whitespace-nowrap">
                {lang === "hi"
                  ? `${wedding.data.weddingTime} (भा.मा.स.)`
                  : `${wedding.data.weddingTime} IST`}
              </span>
            </>
          ) : (
            ""
          )}
        </p>

        {state.phase === "before" && (
          <ScratchSaveDate
            dateText={formatWeddingDate(wedding.data.weddingDate, lang)}
            venueText={wedding.data.venueName}
            hintText={t("rt.countdown.scratchHint")}
            revealBtnLabel={t("rt.countdown.scratchBtn")}
            lang={lang}
          />
        )}

        {(links.google || links.ics) && state.phase === "before" && (
          <a
            href={links.google || links.ics}
            target="_blank"
            rel="noreferrer"
            className="rt-pill-gold mx-auto mt-5 inline-flex min-w-[252px]"
          >
            {t("rt.countdown.save")}
          </a>
        )}

        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="currentColor"
          className="mx-auto mt-6 h-10 w-10 text-[#F2C45A] opacity-90"
        >
          <path d="M12 3.2c.5 1.1 1.4 1.9 2.4 2.2-.9.4-1.6 1.1-2 2-.4-.9-1.1-1.6-2-2 1-.3 1.9-1.1 2.4-2.2Z" />
          <path d="M8.2 9.2c1.1-.7 2.4-1.1 3.8-1.1s2.7.4 3.8 1.1c.6 2.2.2 4.4-1.1 6.1-.7.9-1.6 1.6-2.7 2v2.5h-2v-2.5c-1.1-.4-2-1.1-2.7-2-1.3-1.7-1.7-3.9-1.1-6.1Z" />
          <ellipse cx="12" cy="9.4" rx="5.2" ry="1.3" opacity="0.85" />
        </svg>
      </div>
    </section>
  );
}
