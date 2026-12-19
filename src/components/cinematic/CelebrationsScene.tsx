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
  isPreviewMode,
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
    wedding.celebrationsPhotoUrl || wedding.heroPhotoUrl || wedding.gallery?.[0]?.url;

  const useMobile = viewport.w <= 1200 || tier === "low";
  const isNarrow = viewport.w < 768;
  const outerSize = isNarrow
    ? Math.round(Math.max(204, Math.min(252, viewport.w * 0.58, viewport.h * 0.31)))
    : Math.round(Math.max(244, Math.min(324, viewport.h * 0.41)));
  const innerSize = Math.round(outerSize * 0.72);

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

      if (isPreviewMode()) {
        if (leftRef.current) gsap.set(leftRef.current, { xPercent: 0, opacity: 1 });
        if (rightRef.current) gsap.set(rightRef.current, { xPercent: 0, opacity: 1 });
        if (photoRef.current) gsap.set(photoRef.current, { y: 0, opacity: 1 });
        if (titleRef.current) titleRef.current.style.opacity = "1";
        return;
      }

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
              top: isNarrow ? "52%" : "49%",
              width: outerSize,
              height: outerSize,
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
                  <line x1="100" y1="26" x2="100" y2="76" stroke="#C99A3B" strokeWidth="1.4" opacity="0.85" />
                  <ellipse cx="100" cy="16" rx="6.2" ry="9" fill="#1F294D" opacity="0.92" />
                  <ellipse cx="100" cy="16" rx="3.7" ry="5.4" fill="#C99A3B" />
                  <circle cx="100" cy="15.2" r="1.8" fill="#7A1F2B" />
                  <circle cx="99.4" cy="14.2" r="0.6" fill="#FFF6E5" opacity="0.9" />
                </g>
              ))}
            </svg>
            <div
              className="absolute overflow-hidden rounded-full border-[3px] border-[#C99A3B] bg-[#FFF8EA] shadow-xl ring-1 ring-[#F2C45A]/45"
              style={{
                left: "50%",
                top: "50%",
                width: innerSize,
                height: innerSize,
                transform: "translate(-50%, -50%)",
              }}
            >
              <Image
                src={couplePhotoUrl}
                alt={`${wedding.groomName} & ${wedding.brideName}`}
                unoptimized
                width={innerSize}
                height={innerSize}
                className="h-full w-full object-cover object-[50%_25%]"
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
