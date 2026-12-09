"use client";

import Image from "next/image";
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

  return (
    <section
      data-section="countdown"
      className="kt-scallop-top rt-scallop-blush relative px-4 pb-14 pt-16 text-center"
      style={{ background: "linear-gradient(180deg,#4A0E1E,#7A1F2B)" }}
    >
      <p className="rt-eyebrow text-[#F2C45A]">{t("rt.countdown.eyebrow")}</p>
      <h2
        className="mx-auto mt-3 max-w-[340px] text-[38px] font-semibold leading-[1.08] text-[#FFF2D6] xl:max-w-[780px] xl:text-[56px]"
        style={{ fontFamily: "var(--font-cormorant), serif" }}
      >
        {state.phase === "live"
          ? t("rt.countdown.live")
          : state.phase === "after"
            ? t("rt.countdown.after")
            : t("rt.countdown.title")}
      </h2>

      {state.phase === "before" && (
        <div className="mx-auto mt-8 grid max-w-[342px] grid-cols-4 gap-2.5 xl:max-w-[720px] xl:gap-6">
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className="flex h-[108px] flex-col items-center justify-center rounded-[37px_37px_16px_16px] border border-[rgba(242,196,90,.55)] xl:h-[156px] xl:rounded-[52px_52px_20px_20px]"
              style={{ background: "rgba(255,242,214,.08)" }}
            >
              <span
                className="text-[38px] font-semibold leading-none tabular-nums text-[#F2C45A] xl:text-[68px]"
                style={{
                  fontFamily: "var(--font-cormorant), serif",
                  fontVariantNumeric: "oldstyle-nums",
                }}
                aria-hidden
              >
                {pad(tile.value)}
              </span>
              <span
                className="mt-1.5 text-[13px] tracking-[0.14em] text-[rgba(255,242,214,.92)] xl:mt-2 xl:text-[13px]"
                style={{ fontFamily: "var(--font-cinzel-label), serif" }}
              >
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

      <p
        className="mx-auto mt-6 max-w-[360px] text-[20px] italic text-[#F2C45A] sm:max-w-none"
        style={{ fontFamily: "var(--font-cormorant), serif" }}
      >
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

      <Image
        src="/templates/royal-temple/layers/motif-kalash.webp"
        alt=""
        aria-hidden
        width={56}
        height={56}
        unoptimized
        className="mx-auto mt-6 object-contain opacity-90"
      />
    </section>
  );
}
