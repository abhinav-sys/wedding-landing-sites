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
  lerp,
  resolveLayer,
  smoothstep01,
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
  const riseRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<{ kill: () => void } | null>(null);
  const [cardReveal, setCardReveal] = useState(false);
  const [drawGanesh, setDrawGanesh] = useState(false);

  const useMobile = viewport.w <= 1200 || tier === "low";
  const isNarrow = viewport.w < 768;

  const layers = useMemo(
    () => scene.layers.map((l) => resolveLayer(l, viewport.w, useMobile)),
    [scene.layers, useMobile, viewport.w],
  );

  const bg = layers.find((l) => l.layer.group === "bg");
  const frame = layers.find((l) => l.layer.group === "frame");

  const cw = viewport.w * (isNarrow ? 0.76 : 0.36);
  const ch = viewport.h * (isNarrow ? 0.62 : 0.72);
  const cy = viewport.h * (isNarrow ? 0.25 : 0.16);
  const cx = (viewport.w - cw) / 2;
  const radiusTop = cw / 2;
  const radiusElliptic = cw * 0.42;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const root = rootRef.current;
      if (!root) return;
      triggerRef.current?.kill?.();

      triggerRef.current = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: () =>
          "+=" + Math.round(window.innerHeight * scene.durationVh / 100),
        scrub: window.innerWidth < 768 ? 0.4 : 0.6,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        fastScrollEnd: true,
        onUpdate: (self) => {
          const p = self.progress;
          root.style.opacity = "1";

          const frameT = smoothstep01(clamp01(p / 0.55));
          const scale = lerp(3.2, 1, frameT);
          if (frameRef.current) {
            frameRef.current.style.transform = `translate(-50%, -50%) scale(${scale})`;
          }

          const riseT = smoothstep01(clamp01((p - 0.35) / 0.4));
          if (riseRef.current) {
            const y = lerp(30, 0, riseT);
            riseRef.current.style.transform = `translateY(${y}%)`;
            riseRef.current.style.opacity = String(riseT);
          }

          if (p > 0.28) setCardReveal(true);
          if (p > 0.32) setDrawGanesh(true);
        },
      });
    })();

    return () => {
      cancelled = true;
      triggerRef.current?.kill?.();
      triggerRef.current = null;
    };
  }, [scene.durationVh]);

  // Fallback reveal when pin scrub hasn't advanced yet (e.g. visual-test scroll).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && entry.intersectionRatio > 0.4) {
          setCardReveal(true);
          setDrawGanesh(true);
        }
      },
      { threshold: [0.4, 0.6] },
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
          className="absolute pointer-events-none"
          style={{
            left: "-3%",
            top: "-3%",
            width: "106%",
            height: "106%",
            filter: "blur(5px) saturate(0.9) brightness(1.04)",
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
            loading="lazy"
          />
        </div>
      )}

      {/* Ivory invitation card */}
      <div
        data-card-scale="cqw"
        className="absolute z-[2] overflow-hidden text-center"
        style={{
          left: cx,
          top: cy,
          width: cw,
          height: ch,
          background: `radial-gradient(ellipse at 50% 20%, #FFFDF7 0%, ${theme.ivory} 55%, ${theme.parchment ?? theme.accentSoft} 100%)`,
          borderRadius: `${radiusTop}px ${radiusTop}px 10px 10px / ${radiusElliptic}px ${radiusElliptic}px 10px 10px`,
          border: `1px solid ${theme.gold}8c`,
          boxShadow: "0 18px 50px rgba(74,16,24,.12)",
        }}
      >
        <div
          className="pointer-events-none absolute"
          style={{
            inset: 8,
            borderRadius: `${radiusTop - 6}px ${radiusTop - 6}px 6px 6px / ${radiusElliptic - 4}px ${radiusElliptic - 4}px 6px 6px`,
            border: `1px solid ${theme.gold}55`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.32] mix-blend-multiply"
          style={{
            backgroundImage: 'url("/templates/royal-temple/ui/paper-grain-512w.webp")',
            backgroundSize: "256px",
          }}
          aria-hidden
        />

        <div
          className="relative z-[1] flex h-full flex-col items-center justify-center px-6 py-6 sm:px-8 sm:py-8"
        >
          <StaggerItem show={cardReveal} delay={0}>
            <div
              className="mx-auto mb-1"
              style={{
                height: isNarrow ? viewport.h * 0.095 : viewport.h * 0.125,
                width:
                  (isNarrow ? viewport.h * 0.095 : viewport.h * 0.125) * (1186 / 1760),
              }}
            >
              <GaneshStroke
                active={drawGanesh}
                className="h-full w-full"
                stroke="#8A5C12"
                durationMs={1600}
              />
            </div>
          </StaggerItem>

          <StaggerItem show={cardReveal} delay={0.12}>
            <p
              className="rt-hindi text-[clamp(14px,1.2vw,19px)]"
              style={{ color: "#8A5C12" }}
            >
              ॥ श्री गणेशाय नमः ॥
            </p>
          </StaggerItem>

          <StaggerItem show={cardReveal} delay={0.24} className="mt-2 sm:mt-3.5">
            <p className="rt-eyebrow">{t("rt.invitation.withBlessings")}</p>
            <p className="rt-body rt-person-name mt-1.5 text-[clamp(14px,1.1vw,17px)] opacity-90">
              {wedding.groomParents || "—"}
            </p>
            <p className="rt-script my-0.5 text-[clamp(18px,1.4vw,24px)]">&</p>
            <p className="rt-body rt-person-name text-[clamp(14px,1.1vw,17px)] opacity-90">
              {wedding.brideParents || "—"}
            </p>
          </StaggerItem>

          <StaggerItem show={cardReveal} delay={0.36} className="mt-3 sm:mt-4">
            <OrnamentDivider className="mb-2 sm:mb-3" />
            <p
              className="leading-none"
              style={{
                fontFamily: "var(--font-cormorant), serif",
                fontWeight: 500,
                fontSize: "clamp(1.75rem, 3.6vw, 2.75rem)",
                color: theme.brown,
              }}
            >
              {wedding.groomName}
            </p>
            <p className="rt-script my-1 text-[clamp(22px,1.8vw,30px)]">{t("rt.invitation.and")}</p>
            <FoilText
              as="p"
              className="leading-none"
              style={{
                fontFamily: "var(--font-cormorant), serif",
                fontWeight: 600,
                fontSize: "clamp(1.8rem, 3.7vw, 2.8rem)",
                textShadow: "0 1px 0 rgba(74, 14, 30, 0.25)",
              }}
              sweep={cardReveal}
            >
              {wedding.brideName}
            </FoilText>
          </StaggerItem>

          <StaggerItem show={cardReveal} delay={0.48} className="mt-3 sm:mt-4">
            <p className="rt-eyebrow">{formatWeddingDate(wedding.weddingDate, lang)}</p>
            {venueLine && (
              <p className="rt-body mt-1.5 text-[clamp(13px,1.05vw,16px)]" style={{ color: "#3D1C22" }}>
                {venueLine}
              </p>
            )}
          </StaggerItem>
        </div>
      </div>

      {/* Rising pavilion silhouettes — kept behind ivory card (z-[1]) so date/time stay unobstructed */}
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

      {/* Jharokha frame — scales 3.2 → 1 */}
      {frame && (
        <div
          ref={frameRef}
          className="pointer-events-none absolute left-1/2 top-1/2 z-[5] h-full w-full"
          style={{ transform: "translate(-50%, -50%) scale(3.2)", transformOrigin: "50% 50%" }}
        >
          <Image
            src={frame.src}
            alt={frame.layer.alt}
            unoptimized
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
            loading="lazy"
          />
        </div>
      )}
    </section>
  );
}
