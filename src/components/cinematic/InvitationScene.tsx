"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { FoilText } from "@/components/royal-temple/FoilText";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";
import { useInvite } from "@/lib/invite";
import type { PerfTier } from "@/lib/perf";
import type { WeddingData } from "@/lib/schema";
import type { SceneConfig } from "@/lib/scenes";
import type { ThemeTokens } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";
import { GaneshStroke } from "./GaneshStroke";
import {
  clamp01,
  isPreviewMode,
  lerp,
  loadScrollTrigger,
  resolveLayer,
  useViewport,
} from "./sceneUtils";

function StaggerItem({
  show,
  delay,
  children,
  className = "",
}: {
  show: boolean;
  delay: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        opacity: show ? 1 : 0,
        transform: show ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.55s cubic-bezier(.22,1,.36,1) ${delay}s, transform 0.55s cubic-bezier(.22,1,.36,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

export function InvitationScene({
  scene,
  wedding,
  theme,
  tier,
}: {
  scene: SceneConfig;
  wedding: WeddingData;
  theme: ThemeTokens;
  tier: PerfTier;
}) {
  const viewport = useViewport();
  const { t, lang } = useInvite();
  const rootRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const cardMoveRef = useRef<HTMLDivElement | null>(null);
  const riseRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<{ kill: () => void } | null>(null);
  const [cardReveal, setCardReveal] = useState(true);
  const [drawGanesh, setDrawGanesh] = useState(true);

  const useMobile = viewport.w <= 1200 || tier === "low";
  const isNarrow = viewport.w < 768;

  const layers = useMemo(
    () => scene.layers.map((l) => resolveLayer(l, viewport.w, useMobile)),
    [scene.layers, useMobile, viewport.w],
  );

  const bg = layers.find((l) => l.layer.group === "bg");
  const frame = layers.find((l) => l.layer.group === "frame");

  // Card dimensions per Item 5 spec:
  // Mobile = container width (350px at 390), height 62svh.
  // Desktop = min(46vw, 640px), height min(84svh, 780px), centered inside jharokha opening (>=16px side margin).
  const cw = isNarrow
    ? Math.min(350, Math.max(280, viewport.w - 40))
    : Math.min(viewport.w * 0.46, 640);
  const ch = isNarrow
    ? Math.round(viewport.h * 0.62)
    : Math.min(Math.round(viewport.h * 0.84), 780);
  const cy = isNarrow
    ? Math.round(viewport.h * 0.22)
    : Math.max(82, Math.round((viewport.h - ch) * 0.56));
  // Smooth 15-point Mughal arch clip-path matching borderRadius 50% / 34% so card rises cleanly without faceted corners
  const archClip =
    "polygon(0% 100%, 0% 34%, 2% 24%, 7% 16%, 14% 10%, 23% 5%, 35% 2%, 50% 0%, 65% 2%, 77% 5%, 86% 10%, 93% 16%, 98% 24%, 100% 34%, 100% 100%)";

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { ScrollTrigger } = await loadScrollTrigger();
      if (cancelled) return;

      const root = rootRef.current;
      if (!root) return;
      triggerRef.current?.kill?.();

      const applyProgress = (p: number) => {
        root.style.opacity = "1";
        // Stage 1 (0.00 -> 0.45): Jharokha frame settles from 1.25 -> 1.0 while blessing card is already legible inside aperture
        const frameT = clamp01(p / 0.45);
        const frameScale = lerp(1.25, 1, frameT);
        if (frameRef.current) {
          frameRef.current.style.opacity = "1";
          frameRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${frameScale})`;
        }

        // Keep invitation card & blessing text visible from p = 0 and gently settle into place (no empty arch screen!)
        const cardT = clamp01(p / 0.45);
        if (cardMoveRef.current) {
          const yPct = lerp(10, 0, cardT);
          cardMoveRef.current.style.transform = `translate3d(0, ${yPct}%, 0)`;
          cardMoveRef.current.style.opacity = "1";
        }
        if (riseRef.current) {
          const ry = lerp(24, 0, cardT);
          riseRef.current.style.transform = `translate3d(0, ${ry}%, 0)`;
          riseRef.current.style.opacity = String(clamp01(0.35 + cardT * 0.65));
        }
      };

      const isMobile = window.innerWidth < 768;
      if (isPreviewMode()) {
        applyProgress(1);
        return;
      }
      applyProgress(0);
      const st = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: () =>
          "+=" +
          Math.round(
            (window.innerHeight * Math.max(130, scene.durationVh) * (window.innerWidth < 768 ? 0.55 : 1)) /
              100,
          ),
        scrub: isMobile ? 0.08 : 0.4,
        pin: true,
        pinSpacing: true,
        anticipatePin: isMobile ? 0 : 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
      });

      triggerRef.current = {
        kill: () => st.kill(),
      };
    })();

    return () => {
      cancelled = true;
      triggerRef.current?.kill?.();
      triggerRef.current = null;
    };
  }, [scene.durationVh]);

  // Ensure card content renders inside cardMoveRef if user enters at bottom without scrolling through Stage 1
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && entry.intersectionRatio > 0.65) {
          setCardReveal(true);
          setDrawGanesh(true);
        }
      },
      { threshold: [0.65] },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const venueLine = [
    wedding.venueName,
    wedding.venueAddress,
    wedding.weddingTime,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      ref={rootRef}
      data-cinematic-scene="invitation"
      data-scene="invitation"
      data-protected-rects={scene.protectedRects ? JSON.stringify(scene.protectedRects) : undefined}
      className="theme-royal-temple relative h-[100vh] w-full overflow-hidden"
      style={{ opacity: 1, background: theme.ivory }}
      aria-label="Wedding invitation blessing"
    >
      {bg && (
        <div
          className="pointer-events-none absolute"
          style={{
            left: "-2%",
            top: "-2%",
            width: "104%",
            height: "104%",
            filter: isNarrow ? undefined : "blur(1.5px) saturate(0.95) brightness(1.02)",
          }}
        >
          <Image
            src={bg.src}
            alt=""
            aria-hidden
            unoptimized
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
            decoding="async"
          />
        </div>
      )}

      {/* Arch-clipped opening aperture so card rises strictly inside jharokha and never shows over empty sky */}
      <div
        data-jharokha-aperture="1"
        className="pointer-events-none absolute left-1/2 z-[2] -translate-x-1/2 overflow-hidden"
        style={{
          top: cy,
          width: cw,
          height: ch,
          borderRadius: `50% 50% 12px 12px / 34% 34% 12px 12px`,
          clipPath: archClip,
          WebkitClipPath: archClip,
        }}
      >
        <div
          ref={cardMoveRef}
          data-card-scale="cqw"
          className="pointer-events-auto relative h-full w-full overflow-hidden text-center"
          style={{
            containerType: "inline-size",
            background: `radial-gradient(ellipse at 50% 22%, #FFFDF7 0%, ${theme.ivory} 55%, ${theme.parchment ?? theme.accentSoft} 100%)`,
            borderRadius: `50% 50% 12px 12px / 34% 34% 12px 12px`,
            border: `1px solid ${theme.gold}8c`,
            boxShadow: "0 18px 50px rgba(74,16,24,.14)",
          }}
        >
          <div
            className="pointer-events-none absolute"
            style={{
              inset: 8,
              borderRadius: `50% 50% 8px 8px / 33% 33% 8px 8px`,
              border: `1px solid ${theme.gold}55`,
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.38] mix-blend-multiply"
            style={{
              backgroundImage: 'url("/templates/royal-temple/ui/paper-grain-512w.webp")',
              backgroundSize: "256px",
            }}
            aria-hidden
          />

          <div className="relative z-[1] flex h-full flex-col items-center justify-center gap-5 px-[6cqw] py-[6cqw]">
            <StaggerItem show={cardReveal} delay={0} className="flex flex-col items-center">
              <div
                className="mx-auto mb-1"
                style={{
                  height: "16cqw",
                  width: "calc(16cqw * 1186 / 1760)",
                  maxHeight: 96,
                  maxWidth: 65,
                }}
              >
                <GaneshStroke
                  active={drawGanesh}
                  className="h-full w-full"
                  stroke="#8A5C12"
                  durationMs={1400}
                />
              </div>
              <p
                className="rt-hindi"
                style={{
                  fontSize: "max(13px, 3.6cqw)",
                  lineHeight: 1.4,
                  color: "#8A5C12",
                }}
              >
                ॥ श्री गणेशाय नमः ॥
              </p>
            </StaggerItem>

            <StaggerItem show={cardReveal} delay={0.1}>
              <p
                className="rt-eyebrow"
                style={{ fontSize: "max(13px, 3.6cqw)", lineHeight: 1.3 }}
              >
                {t("rt.invitation.withBlessings")}
              </p>
              <p
                className="rt-body rt-person-name mt-2 opacity-90"
                style={{ fontSize: "max(14px, 3.8cqw)", lineHeight: 1.45 }}
              >
                {wedding.groomParents || "—"}
              </p>
              <p
                className="rt-script my-0.5"
                style={{ fontSize: "max(16px, 4.6cqw)", lineHeight: 1.2 }}
              >
                &
              </p>
              <p
                className="rt-body rt-person-name opacity-90"
                style={{ fontSize: "max(14px, 3.8cqw)", lineHeight: 1.45 }}
              >
                {wedding.brideParents || "—"}
              </p>
            </StaggerItem>

            <StaggerItem show={cardReveal} delay={0.2} className="w-full">
              <OrnamentDivider className="mb-3" />
              <p
                className="leading-none"
                style={{
                  fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
                  fontWeight: 600,
                  fontSize: "max(28px, 10cqw)",
                  lineHeight: 0.96,
                  color: theme.brown,
                }}
              >
                {wedding.groomName}
              </p>
              <p
                className="rt-script my-1"
                style={{ fontSize: "max(18px, 5cqw)", lineHeight: 1.15 }}
              >
                {t("rt.invitation.and")}
              </p>
              <FoilText
                as="p"
                className="leading-none"
                style={{
                  fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
                  fontWeight: 600,
                  fontSize: "max(28px, 10cqw)",
                  lineHeight: 0.96,
                  textShadow: "0 1px 0 rgba(74, 14, 30, 0.22)",
                }}
                sweep={cardReveal}
              >
                {wedding.brideName}
              </FoilText>
            </StaggerItem>

            <StaggerItem show={cardReveal} delay={0.3}>
              <p
                className="rt-eyebrow"
                style={{ fontSize: "max(13px, 3.6cqw)", lineHeight: 1.3 }}
              >
                {formatWeddingDate(wedding.weddingDate, lang)}
              </p>
              {venueLine && (
                <p
                  className="rt-body mt-1.5"
                  style={{
                    fontSize: "max(14px, 4.2cqw)",
                    lineHeight: 1.4,
                    color: "#3D1C22",
                  }}
                >
                  {venueLine}
                </p>
              )}
            </StaggerItem>
          </div>
        </div>
      </div>

      {/* Rising pavilion silhouettes — kept behind arch opening */}
      <div
        ref={riseRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[22%] opacity-0"
        aria-hidden
      >
        <svg viewBox="0 0 1200 200" className="h-full w-full" preserveAspectRatio="none">
          <path
            d="M0 200 V120 Q80 90 140 120 V200 Z M180 200 V100 Q240 60 300 100 V200 Z M340 200 V110 Q420 50 500 110 V200 Z M560 200 V95 Q640 40 720 95 V200 Z M760 200 V110 Q840 55 920 110 V200 Z M960 200 V120 Q1040 85 1100 120 V200 Z M1120 200 V130 Q1160 100 1200 130 V200 Z"
            fill={theme.deepMaroon ?? theme.cta}
            opacity="0.35"
          />
          <path
            d="M220 100 Q260 40 300 100 M620 95 Q660 30 700 95 M860 110 Q900 50 940 110"
            fill="none"
            stroke={theme.gold}
            strokeWidth="3"
            opacity="0.55"
          />
        </svg>
      </div>

      {/* Jharokha carved frame — wider on mobile (126vw) so 350px card fits cleanly inside stone pillars with >=16px margin */}
      {frame && (
        <div
          ref={frameRef}
          className="pointer-events-none absolute left-1/2 top-1/2 z-[5]"
          style={{
            width: isNarrow ? "126vw" : "106vw",
            height: isNarrow ? "112vh" : "104vh",
            transformOrigin: "50% 50%",
          }}
        >
          <Image
            src={frame.src}
            alt={frame.layer.alt}
            unoptimized
            fill
            sizes="126vw"
            style={{ objectFit: "cover" }}
            priority
            decoding="sync"
          />
        </div>
      )}
    </section>
  );
}
