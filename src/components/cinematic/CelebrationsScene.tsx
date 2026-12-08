"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AddAllToCalendar } from "@/components/wedding/AddToCalendar";
import { FoilText } from "@/components/royal-temple/FoilText";
import { OrnamentDivider } from "@/components/royal-temple/OrnamentDivider";
import type { PerfTier } from "@/lib/perf";
import type { WeddingData } from "@/lib/schema";
import type { SceneConfig } from "@/lib/scenes";
import type { ThemeTokens } from "@/lib/themes";
import { EventFlipCard } from "./EventFlipCard";
import {
  clamp01,
  lerp,
  resolveLayer,
  smoothstep01,
  useViewport,
} from "./sceneUtils";

export function CelebrationsScene({
  scene,
  wedding,
  theme,
  tier,
  slug,
}: {
  scene: SceneConfig;
  wedding: WeddingData;
  theme: ThemeTokens;
  tier: PerfTier;
  slug?: string;
}) {
  const viewport = useViewport();
  const pinRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<{ kill: () => void } | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const [cardsIn, setCardsIn] = useState(false);

  const useMobile = viewport.w <= 1200 || tier === "low";
  const isNarrow = viewport.w < 768;

  const layers = useMemo(
    () => scene.layers.map((l) => resolveLayer(l, viewport.w, useMobile)),
    [scene.layers, useMobile, viewport.w],
  );

  const bg = layers.find((l) => l.layer.group === "bg");
  const peacockL = layers.find((l) => l.layer.group === "peacock-left");
  const peacockR = layers.find((l) => l.layer.group === "peacock-right");

  // Art-preview placement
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

      // Peacock slide on enter (1.2s expo.out) — not scrubbed.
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
        scrub: 0.6,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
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
          const fadeOutT = clamp01((p - 0.88) / 0.12);
          const sceneOpacity = p > 0.88 ? 1 - smoothstep01(fadeOutT) : 1;
          root.style.opacity = String(sceneOpacity);
          if (titleRef.current) {
            titleRef.current.style.opacity = String(
              lerp(0, 1, smoothstep01(clamp01((p - 0.15) / 0.25))) * sceneOpacity,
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

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (typeof IntersectionObserver === "undefined") {
      setCardsIn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setCardsIn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(panel);
    return () => io.disconnect();
  }, []);

  const coupleTitle = `${wedding.groomName} & ${wedding.brideName}`;

  return (
    <>
      <section
        ref={pinRef}
        data-cinematic-scene="celebrations"
        className="theme-royal-temple relative h-[100vh] w-full overflow-hidden"
        style={{ opacity: 1, background: theme.ivory }}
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
              priority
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
          className="absolute left-0 right-0 z-[3] px-4 text-center opacity-0"
          style={{ top: "7%" }}
        >
          <p className="rt-eyebrow" style={{ color: theme.highlightGold ?? theme.gold }}>
            The Celebrations
          </p>
          <p
            className="mt-2"
            style={{
              fontFamily: "var(--font-cormorant), serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: "clamp(1.5rem, 4vw, 2.4rem)",
              color: theme.parchment ?? "#F3E7D3",
              textShadow: "0 2px 14px rgba(0,0,0,.35)",
            }}
          >
            Mehendi, Sangeet &amp; the Pheras
          </p>
        </div>
      </section>

      {/* Normal-flow parchment panel with flip cards */}
      <section
        ref={panelRef}
        data-cinematic-scene="celebrations-panel"
        className="theme-royal-temple relative px-4 py-16"
        style={{ background: theme.ivory, color: theme.brown }}
      >
        <div
          className="relative mx-auto max-w-4xl overflow-hidden px-4 py-10 sm:px-10"
          style={{
            background: theme.parchment ?? theme.accentSoft,
            border: `1px solid ${theme.gold}66`,
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.32] mix-blend-multiply"
            style={{
              backgroundImage: 'url("/templates/royal-temple/ui/paper-grain-512w.webp")',
              backgroundSize: "256px",
            }}
            aria-hidden
          />
          <div className="relative z-[1] text-center">
            <FoilText as="h2" className="rt-title">
              The Celebrations
            </FoilText>
            <OrnamentDivider className="mt-4" />
            {slug && <AddAllToCalendar slug={slug} theme={theme} />}
          </div>

          <div className="relative z-[1] mt-10 flex flex-wrap items-stretch justify-center gap-6">
            {wedding.events.map((event, i) => (
              <EventFlipCard
                key={event.id}
                event={event}
                theme={theme}
                coupleTitle={coupleTitle}
                slug={slug}
                mapFallback={wedding.mapLink}
                style={{
                  opacity: cardsIn ? 1 : 0,
                  transform: cardsIn ? "translateY(0)" : "translateY(60px)",
                  transition: `opacity 0.55s cubic-bezier(.22,1,.36,1) ${i * 0.1}s, transform 0.55s cubic-bezier(.22,1,.36,1) ${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
