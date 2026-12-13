"use client";

import { useState } from "react";
import Image from "next/image";
import { useInvite } from "@/lib/invite";
import { useReveal } from "@/components/effects/useReveal";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";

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
      <Image
        src={`/templates/royal-temple/layers/corner-floral-photo-${side}.webp`}
        alt=""
        aria-hidden
        width={56}
        height={56}
        unoptimized
        className={`pointer-events-none absolute top-3 opacity-80 ${
          side === "left" ? "left-3" : "right-3"
        }`}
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
          <OrnamentDivider glyph="kalash" className="my-5" />
          <p className="rt-eyebrow">{t("rt.family.withLove")}</p>
          <p className="rt-lead mx-auto mt-3 max-w-[40ch] not-italic tracking-wide text-[var(--kt-maroon-deep)]">
            {shown.map((name, i) => (
              <span key={name}>
                {i > 0 && <span className="mx-2 text-[var(--kt-gold-text)]">&middot;</span>}
                {name}
              </span>
            ))}
            {more > 0 && (
              <button
                type="button"
                className="rt-caption ml-2 inline-flex min-h-[32px] items-center text-[var(--kt-maroon)] underline underline-offset-2"
                onClick={() => setExpanded(true)}
              >
                +{more} {t("rt.family.more")}
              </button>
            )}
          </p>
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
