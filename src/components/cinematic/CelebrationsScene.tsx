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
  resolveLayer,
  smoothstep01,
  useViewport,
} from "./sceneUtils";

export function CelebrationsScene({
  scene,
  wedding: _wedding,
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
  void _wedding;
  void _slug;
  const viewport = useViewport();
  const { t } = useInvite();
  const pinRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<{ kill: () => void } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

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
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const root = pinRef.current;
      if (!root) return;
      triggerRef.current?.kill?.();

      if (leftRef.current) {
        gsap.set(leftRef.current, { xPercent: -18, opacity: 0 });
      }
      if (rightRef.current) {
        gsap.set(rightRef.current, { xPercent: 18, opacity: 0 });
      }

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
        onEnter: () => {
          if (tier === "low") {
            if (leftRef.current) gsap.set(leftRef.current, { xPercent: 0, opacity: 1 });
            if (rightRef.current) gsap.set(rightRef.current, { xPercent: 0, opacity: 1 });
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
        },
        onEnterBack: () => {
          if (leftRef.current) gsap.set(leftRef.current, { xPercent: 0, opacity: 1 });
          if (rightRef.current) gsap.set(rightRef.current, { xPercent: 0, opacity: 1 });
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
              loading="lazy"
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

        <div
          ref={titleRef}
          className="absolute left-0 right-0 z-[3] px-6 text-center opacity-0"
          style={{ top: "max(114px, 14svh)" }}
        >
          <div
            className="mx-auto inline-block rounded-[28px] px-6 py-4"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,246,229,.92), rgba(255,246,229,.72))",
            }}
          >
            <p className="rt-eyebrow" style={{ color: "#8A5F0E" }}>
              {t("rt.events.eyebrow")}
            </p>
            <p
              className="mt-2"
              style={{
                fontFamily: "var(--font-cormorant), serif",
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: "clamp(1.5rem, 4vw, 2.4rem)",
                color: "#4A0E1E",
              }}
            >
              {t("rt.celebrations.subtitle")}
            </p>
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
