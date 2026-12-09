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
      className="rt-card relative w-full overflow-hidden text-center"
      style={{
        borderTop: "none",
      }}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ background: "linear-gradient(90deg,#7A1F2B,#B8801A)" }}
      />
      <p className="rt-eyebrow">{label}</p>
      <h3 className="rt-h3 mt-2">{parents}</h3>
      {grandparents && (
        <p className="rt-lead mt-2 text-[var(--kt-muted)]">
          {grandparents}
        </p>
      )}
      {chips.length > 0 && (
        <>
          <div className="my-4 h-px bg-[rgba(184,128,26,.35)]" />
          <p className="rt-eyebrow">{t("rt.family.withLove")}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {shown.map((name) => (
              <span
                key={name}
                className="rt-caption inline-flex h-8 items-center rounded-full border border-[rgba(184,128,26,.35)] bg-[var(--kt-parchment)] px-3 text-[var(--kt-ink)]"
              >
                {name}
              </span>
            ))}
            {more > 0 && (
              <button
                type="button"
                className="rt-caption inline-flex min-h-[44px] items-center rounded-full border border-[rgba(184,128,26,.35)] px-4"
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
      className="rt-sec"
      style={{ background: "linear-gradient(180deg,#F6EEDB,#FBE3DC)" }}
    >
      <div className="rt-container">
        <div className="rt-head" data-reveal>
          <p className="rt-hindi text-[var(--kt-gold-text)]">{t("rt.family.hi")}</p>
          <p className="rt-eyebrow text-[var(--kt-maroon)]">{t("rt.family.eyebrow")}</p>
          <h2 className="rt-h2">{t("rt.family.title")}</h2>
          <p className="rt-lead text-[var(--kt-muted)]">{t("rt.family.sub")}</p>
        </div>
        <div className="relative grid gap-[var(--rt-card-gap)] xl:grid-cols-2">
          <SideCard
            side="left"
            label={t("rt.family.sonOf")}
            parents={groom?.parents}
            grandparents={groom?.grandparents}
            relatives={[...(groom?.siblings || []), ...(groom?.relatives || [])]}
            note={groom?.note}
          />
          <SideCard
            side="right"
            label={t("rt.family.daughterOf")}
            parents={bride?.parents}
            grandparents={bride?.grandparents}
            relatives={[...(bride?.siblings || []), ...(bride?.relatives || [])]}
            note={bride?.note}
          />
        </div>
      </div>
    </section>
  );
}
