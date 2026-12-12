"use client";

import type { CSSProperties } from "react";
import { useInvite } from "@/lib/invite";
import type { OpeningKind } from "@/templates/kernel/def";

function Art({
  base,
  className,
  priority,
}: {
  base: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <picture>
      <source srcSet={`${base}.avif`} type="image/avif" />
      { }
      <img
        src={`${base}.webp`}
        alt=""
        aria-hidden
        className={className}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : {})}
      />
    </picture>
  );
}

export function Petals({ count = 14 }: { count?: number }) {
  return (
    <span className="kn-petals" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 17 + 6) % 100}%`,
            animationDelay: `${(i % 7) * 0.7}s`,
            animationDuration: `${9 + (i % 5)}s`,
            width: 8 + (i % 4) * 3,
            height: 12 + (i % 3) * 3,
          }}
        />
      ))}
    </span>
  );
}

type Props = {
  kind: OpeningKind;
  phase: "closed" | "opening";
  onOpen: () => void;
  medallion: string;
  guestName?: string;
  gateDoors?: string;
  seal?: string;
};

export function Opening({ kind, phase, onOpen, medallion, guestName, gateDoors, seal }: Props) {
  const { t } = useInvite();
  const greet = guestName
    ? t("kn.gate.greetGuest", { guest: guestName })
    : t("kn.gate.greet");
  const opening = phase === "opening";

  const commonCore = (
    <span className="kn-gate__core">
      <Art base={medallion} className="kn-gate__seal" priority />
      <span className="kn-gate__greet">{greet}</span>
      <span className="kn-gate__cta">{t("kn.gate.cta")}</span>
    </span>
  );

  if (kind === "image-doors" && gateDoors) {
    return (
      <button
        type="button"
        className="kn-gate kn-gate--image"
        data-opening={opening ? "true" : "false"}
        data-opening-kind="image-doors"
        onClick={onOpen}
        aria-label={t("kn.gate.cta")}
      >
        <span className="kn-idoor-stage" aria-hidden>
          <span className="kn-idoor kn-idoor--l">
            <Art base={gateDoors} className="kn-idoor__img" priority />
          </span>
          <span className="kn-idoor kn-idoor--r">
            <Art base={gateDoors} className="kn-idoor__img kn-idoor__img--r" priority />
          </span>
        </span>
        <Petals />
        <span className="kn-gate__core">
          <Art base={seal || medallion} className="kn-gate__seal kn-gate__seal--wax" priority />
          <span className="kn-gate__cta kn-gate__cta--pill">{t("kn.gate.tap")}</span>
        </span>
      </button>
    );
  }

  if (kind === "doors" || kind === "jharokha") {
    return (
      <button
        type="button"
        className="kn-gate"
        data-opening={opening ? "true" : "false"}
        data-opening-kind={kind}
        onClick={onOpen}
        aria-label={t("kn.gate.cta")}
      >
        <span className="kn-gate__door kn-gate__door--l kn-jaali" aria-hidden />
        <span className="kn-gate__door kn-gate__door--r kn-jaali" aria-hidden />
        {commonCore}
      </button>
    );
  }

  if (kind === "curtains") {
    return (
      <button
        type="button"
        className="kn-gate"
        data-opening={opening ? "true" : "false"}
        data-opening-kind="curtains"
        onClick={onOpen}
        aria-label={t("kn.gate.cta")}
        style={{ background: "var(--kn-accent)" }}
      >
        <span
          className="kn-gate__door kn-gate__door--l"
          aria-hidden
          style={curtainStyle("left", opening)}
        />
        <span
          className="kn-gate__door kn-gate__door--r"
          aria-hidden
          style={curtainStyle("right", opening)}
        />
        {commonCore}
      </button>
    );
  }

  if (kind === "scroll") {
    return (
      <button
        type="button"
        className="kn-gate"
        data-opening={opening ? "true" : "false"}
        data-opening-kind="scroll"
        onClick={onOpen}
        aria-label={t("kn.gate.cta")}
        style={{
          background: `radial-gradient(ellipse at center, var(--kn-paper), var(--kn-bg))`,
        }}
      >
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: "12% 18%",
            border: "2px solid var(--kn-gold)",
            borderRadius: 12,
            background: "var(--kn-paper)",
            transform: opening ? "scaleY(0.05)" : "scaleY(1)",
            transformOrigin: "top center",
            transition: "transform 1.1s var(--kn-ease, cubic-bezier(0.22,1,0.36,1))",
            boxShadow: "0 20px 40px rgba(0,0,0,.2)",
          }}
        />
        {commonCore}
      </button>
    );
  }

  // envelope | seal — centred card with medallion
  return (
    <button
      type="button"
      className="kn-gate"
      data-opening={opening ? "true" : "false"}
      data-opening-kind={kind}
      onClick={onOpen}
      aria-label={t("kn.gate.cta")}
      style={{
        background: `radial-gradient(ellipse at 50% 40%, var(--kn-accent-soft), var(--kn-accent))`,
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          width: "min(78vw, 340px)",
          height: "min(58vh, 420px)",
          borderRadius: kind === "seal" ? 24 : "12px 12px 28px 28px",
          background: "var(--kn-paper)",
          border: "2px solid var(--kn-gold)",
          boxShadow: "0 24px 60px rgba(0,0,0,.28)",
          transform: opening ? "translateY(-18%) scale(0.92)" : "none",
          opacity: opening ? 0 : 1,
          transition: "transform 1s ease, opacity .8s ease",
        }}
      />
      {commonCore}
    </button>
  );
}

function curtainStyle(side: "left" | "right", opening: boolean): CSSProperties {
  return {
    background: `linear-gradient(180deg, var(--kn-gold-light), var(--kn-rose, #c9607a), var(--kn-accent))`,
    transform: opening
      ? side === "left"
        ? "translateX(-105%)"
        : "translateX(105%)"
      : "none",
    boxShadow: "inset 0 0 40px rgba(0,0,0,.25)",
  };
}
