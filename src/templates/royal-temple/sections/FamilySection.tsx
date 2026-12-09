"use client";

import { useState } from "react";
import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";

function SideCard({
  label,
  parents,
  grandparents,
  relatives,
  note,
  side,
}: {
  label: string;
  parents?: string;
  grandparents?: string;
  relatives?: string[];
  note?: string;
  side: "left" | "right";
}) {
  const { t } = useInvite();
  const [expanded, setExpanded] = useState(false);
  if (!parents) return null;
  const chips = relatives || [];
  const shown = expanded ? chips : chips.slice(0, 8);
  const more = chips.length - shown.length;

  return (
    <article
      data-reveal
      className="rt-card relative mx-auto w-full max-w-[342px] overflow-hidden text-center xl:max-w-[576px]"
      style={{
        borderTop: "none",
        paddingTop: 24,
      }}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ background: "linear-gradient(90deg,#7A1F2B,#B8801A)" }}
      />
      <p className="rt-eyebrow">{label}</p>
      <h3
        className="mt-2 text-[24px] font-semibold text-[var(--kt-maroon-deep)]"
        style={{ fontFamily: "var(--font-cormorant), serif" }}
      >
        {parents}
      </h3>
      {grandparents && (
        <p
          className="mt-2 text-[16px] italic text-[var(--kt-muted)]"
          style={{ fontFamily: "var(--font-cormorant), serif" }}
        >
          {grandparents}
        </p>
      )}
      {chips.length > 0 && (
        <>
          <div className="my-4 h-px bg-[rgba(184,128,26,.35)]" />
          <p className="rt-eyebrow text-[9.5px]">{t("rt.family.withLove")}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {shown.map((name) => (
              <span
                key={name}
                className="inline-flex h-8 items-center rounded-full border border-[rgba(184,128,26,.35)] bg-[var(--kt-parchment)] px-3 text-[13px] text-[var(--kt-ink)]"
              >
                {name}
              </span>
            ))}
            {more > 0 && (
              <button
                type="button"
                className="inline-flex h-11 items-center rounded-full border border-[rgba(184,128,26,.35)] px-4 text-[13px]"
                onClick={() => setExpanded(true)}
              >
                +{more} {t("rt.family.more")}
              </button>
            )}
          </div>
        </>
      )}
      {note && <p className="rt-body mx-auto mt-4">{note}</p>}
      <span className="sr-only">{side}</span>
    </article>
  );
}

export function FamilySection() {
  const { wedding, t } = useInvite();
  const ref = useReveal<HTMLElement>({ childSelector: "[data-reveal]" });
  const family = wedding.data.family;
  const groom = family?.groom;
  const bride = family?.bride;
  if (!groom?.parents && !bride?.parents) return null;

  return (
    <section
      ref={ref}
      data-section="family"
      className="px-4 py-10 sm:py-16"
      style={{ background: "linear-gradient(180deg,#F6EEDB,#FBE3DC)" }}
    >
      <div className="text-center" data-reveal>
        <p className="rt-hindi text-[14px] text-[var(--kt-gold-text)]">{t("rt.family.hi")}</p>
        <p className="rt-eyebrow mt-1 text-[var(--kt-maroon)]">{t("rt.family.eyebrow")}</p>
        <h2 className="rt-h2 mt-3">{t("rt.family.title")}</h2>
        <p
          className="mt-2 text-[15px] italic text-[var(--kt-muted)]"
          style={{ fontFamily: "var(--font-cormorant), serif" }}
        >
          {t("rt.family.sub")}
        </p>
      </div>
      <div className="relative mx-auto mt-10 flex max-w-[1200px] flex-col gap-8 xl:flex-row xl:justify-center xl:gap-16">
        <SideCard
          side="left"
          label={t("rt.family.sonOf")}
          parents={groom?.parents}
          grandparents={groom?.grandparents}
          relatives={[...(groom?.siblings || []), ...(groom?.relatives || [])]}
          note={groom?.note}
        />
        <span
          aria-hidden
          className="mx-auto hidden text-2xl text-[var(--kt-gold)] xl:absolute xl:left-1/2 xl:top-1/2 xl:block xl:-translate-x-1/2 xl:-translate-y-1/2"
        >
          ❖
        </span>
        <SideCard
          side="right"
          label={t("rt.family.daughterOf")}
          parents={bride?.parents}
          grandparents={bride?.grandparents}
          relatives={[...(bride?.siblings || []), ...(bride?.relatives || [])]}
          note={bride?.note}
        />
      </div>
    </section>
  );
}
