"use client";

import { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { useInvite } from "@/lib/invite";
import type { PerfTier } from "@/lib/perf";
import type { WeddingData } from "@/lib/schema";
import type { SceneConfig } from "@/lib/scenes";
import type { ThemeTokens } from "@/lib/themes";
import {
  clamp01,
  lerp,
  loadScrollTrigger,
  resolveLayer,
  smoothstep01,
  useViewport,
} from "./sceneUtils";

/** Peacock-feather "eyes" ringing the courtyard couple medallion — echoes the peacocks already flanking this scene instead of reusing the plain gold-pill frame used elsewhere. */
const FEATHER_ANGLES = Array.from({ length: 12 }, (_, i) => (360 / 12) * i);

export function CelebrationsScene({
  scene,
  wedding,
  theme,
  tier,
  slug: _slug,
}: {
  scene: SceneConfig;
  wedding: WeddingData;
  theme: ThemeTokens;
  tier: PerfTier;
  slug?: string;
}) {
  void _slug;
  const viewport = useViewport();
  const { t } = useInvite();
  const pinRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<{ kill: () => void } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const couplePhotoUrl =
    wedding.celebrationsPhotoUrl || wedding.gallery?.[2]?.url || wedding.heroPhotoUrl;

  const useMobile = viewport.w <= 1200 || tier === "low";
  const isNarrow = viewport.w < 768;

  const layers = useMemo(
    () => scene.layers.map((l) => resolveLayer(l, viewport.w, useMobile)),
    [scene.layers, useMobile, viewport.w],
  );

  const bg = layers.find((l) => l.layer.group === "bg");
  const peacockL = layers.find((l) => l.layer.group === "peacock-left");
  const peacockR = layers.find((l) => l.layer.group === "peacock-right");

  const ly = viewport.h * (isNarrow ? 0.775 : 0.875);
  const leftW = viewport.w * (isNarrow ? 0.56 : 0.25);
  const leftH = peacockL ? leftW * (peacockL.h / Math.max(1, peacockL.w)) : leftW * 0.62;
  const rightH = leftH * 1.08;
  const rightW = peacockR
    ? rightH * (peacockR.w / Math.max(1, peacockR.h))
    : leftW * 0.85;
  const leftX = (isNarrow ? viewport.w * 0.17 : viewport.w * 0.165) - leftW * 0.8;
  const leftY = ly - leftH * 0.93;
  const rightX = (isNarrow ? viewport.w * 0.85 : viewport.w * 0.84) - rightW * 0.36;
  const rightY = ly - rightH * 0.97;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { gsap, ScrollTrigger } = await loadScrollTrigger();
      if (cancelled) return;

      const root = pinRef.current;
      if (!root) return;
      triggerRef.current?.kill?.();

      if (leftRef.current) {
        gsap.set(leftRef.current, { xPercent: -18, opacity: 0 });
      }
      if (rightRef.current) {
        gsap.set(rightRef.current, { xPercent: 18, opacity: 0 });
      }
      if (photoRef.current) {
        gsap.set(photoRef.current, { y: 24, opacity: 0 });
      }

      const isMobile = window.innerWidth < 768;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      triggerRef.current = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: () =>
          "+=" +
          Math.round((window.innerHeight * scene.durationVh * (window.innerWidth < 768 ? 0.55 : 1)) / 100),
        scrub: isMobile ? 0.08 : 0.6,
        pin: true,
        pinSpacing: true,
        anticipatePin: isMobile ? 0 : 1,
        invalidateOnRefresh: true,
        onEnter: () => {
          if (reduceMotion) {
            if (leftRef.current) gsap.set(leftRef.current, { xPercent: 0, opacity: 1 });
            if (rightRef.current) gsap.set(rightRef.current, { xPercent: 0, opacity: 1 });
            if (photoRef.current) gsap.set(photoRef.current, { y: 0, opacity: 1 });
            return;
          }
          if (leftRef.current) {
            gsap.to(leftRef.current, {
              xPercent: 0,
              opacity: 1,
              duration: 1.2,
              ease: "expo.out",
            });
          }
          if (rightRef.current) {
            gsap.to(rightRef.current, {
              xPercent: 0,
              opacity: 1,
              duration: 1.2,
              ease: "expo.out",
            });
          }
          if (photoRef.current) {
            gsap.to(photoRef.current, {
              y: 0,
              opacity: 1,
              duration: 1.1,
              delay: 0.15,
              ease: "expo.out",
            });
          }
        },
        onEnterBack: () => {
          if (leftRef.current) gsap.set(leftRef.current, { xPercent: 0, opacity: 1 });
          if (rightRef.current) gsap.set(rightRef.current, { xPercent: 0, opacity: 1 });
          if (photoRef.current) gsap.set(photoRef.current, { y: 0, opacity: 1 });
        },
        onUpdate: (self) => {
          const p = self.progress;
          root.style.opacity = "1";
          if (titleRef.current) {
            titleRef.current.style.opacity = String(
              lerp(0, 1, smoothstep01(clamp01((p - 0.15) / 0.25))),
            );
          }
        },
      });
    })();

    return () => {
      cancelled = true;
      triggerRef.current?.kill?.();
      triggerRef.current = null;
    };
  }, [scene.durationVh, tier]);

  return (
    <>
      <section
        ref={pinRef}
        data-cinematic-scene="celebrations"
        data-scene="celebrations"
        data-protected-rects={scene.protectedRects ? JSON.stringify(scene.protectedRects) : undefined}
        className="theme-royal-temple relative h-[100svh] w-full overflow-hidden"
        style={{ opacity: 1, background: theme.ivory || "#F9DCC6" }}
        aria-label="The celebrations garden"
      >
        {bg && (
          <div className="absolute inset-0">
            <Image
              src={bg.src}
              alt={bg.layer.alt}
              unoptimized
              fill
              sizes="100vw"
              style={{ objectFit: "cover" }}
              loading="eager"
              decoding="async"
            />
          </div>
        )}

        {peacockL && (
          <div
            ref={leftRef}
            className="pointer-events-none absolute z-[2]"
            style={{
              left: leftX,
              top: leftY,
              width: leftW,
              height: leftH,
            }}
          >
            <Image
              src={peacockL.src}
              alt={peacockL.layer.alt}
              unoptimized
              width={Math.round(leftW)}
              height={Math.round(leftH)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        )}

        {peacockR && (
          <div
            ref={rightRef}
            className="pointer-events-none absolute z-[2]"
            style={{
              left: rightX,
              top: rightY,
              width: rightW,
              height: rightH,
            }}
          >
            <Image
              src={peacockR.src}
              alt={peacockR.layer.alt}
              unoptimized
              width={Math.round(rightW)}
              height={Math.round(rightH)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        )}

        {couplePhotoUrl && (
          <div
            ref={photoRef}
            className="pointer-events-none absolute left-1/2 z-[2] -translate-x-1/2"
            style={{
              top: "56%",
              width: isNarrow ? 172 : 228,
              height: isNarrow ? 172 : 228,
              opacity: 0,
            }}
          >
            <svg
              viewBox="0 0 200 200"
              className="absolute inset-0 h-full w-full"
              aria-hidden
              focusable="false"
            >
              {FEATHER_ANGLES.map((angle) => (
                <g key={angle} transform={`rotate(${angle} 100 100)`}>
                  <line x1="100" y1="34" x2="100" y2="76" stroke="#C99A3B" strokeWidth="1.4" opacity="0.85" />
                  <ellipse cx="100" cy="20" rx="7" ry="10.5" fill="#1F294D" opacity="0.92" />
                  <ellipse cx="100" cy="20" rx="4.2" ry="6.3" fill="#C99A3B" />
                  <circle cx="100" cy="19" r="2.1" fill="#7A1F2B" />
                  <circle cx="99.3" cy="17.8" r="0.7" fill="#FFF6E5" opacity="0.9" />
                </g>
              ))}
            </svg>
            <div
              className="absolute overflow-hidden rounded-full border-2 border-[#C99A3B] bg-[#FFF8EA] shadow-xl"
              style={{
                left: "50%",
                top: "50%",
                width: isNarrow ? 112 : 150,
                height: isNarrow ? 112 : 150,
                transform: "translate(-50%, -50%)",
              }}
            >
              <Image
                src={couplePhotoUrl}
                alt={`${wedding.groomName} & ${wedding.brideName}`}
                unoptimized
                width={150}
                height={150}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}

        <div
          ref={titleRef}
          className="rt-container--narrow pointer-events-none absolute inset-x-0 z-[3] text-center opacity-0"
          style={{ top: "var(--rt-top-safe)" }}
        >
          <div
            className="mx-auto inline-block rounded-[28px] px-[var(--rt-card-pad)] py-[var(--rt-s4)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,246,229,.94), rgba(255,246,229,.78))",
            }}
          >
            <p className="rt-eyebrow" style={{ color: "#8A5F0E" }}>
              {t("rt.events.eyebrow")}
            </p>
            <h2 className="rt-h2 mt-[var(--rt-gap-eye)]">
              {t("rt.celebrations.subtitle")}
            </h2>
          </div>
        </div>
      </section>

      {/* Event cards live in EventsSection (v2). Marker kept for visual tests. */}
      <div
        ref={panelRef}
        data-cinematic-scene="celebrations-panel"
        className="sr-only"
        aria-hidden
      />
    </>
  );
}
