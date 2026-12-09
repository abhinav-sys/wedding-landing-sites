"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useInvite } from "@/lib/invite";
import { usePrefersReducedMotion, type PerfTier } from "@/lib/perf";

const FallingPetalsCanvas = dynamic(
  () => import("@/components/effects/FallingPetalsCanvas").then((m) => m.FallingPetalsCanvas),
  { ssr: false },
);
import type { WeddingData } from "@/lib/schema";
import type { SceneConfig } from "@/lib/scenes";
import type { ThemeTokens } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";
import { ROYAL_TEMPLE_HERO_LQIP } from "@/templates/royal-temple/hero-lqip";
import { ResponsiveArt } from "./ResponsiveArt";
import {
  anchorPosition,
  clamp01,
  lerp,
  resolveLayer,
  smoothstep01,
  useViewport,
} from "./sceneUtils";

export function ApproachScene({
  scene,
  theme,
  tier,
  wedding,
  disabledParticles,
}: {
  scene: SceneConfig;
  theme: ThemeTokens;
  tier: PerfTier;
  wedding: WeddingData;
  disabledParticles?: boolean;
}) {
  const viewport = useViewport();
  const { t, lang } = useInvite();
  const reduce = usePrefersReducedMotion();
  const [loadS2, setLoadS2] = useState(false);
  const [particlesAllowed, setParticlesAllowed] = useState(false);
  const loadS2Ref = useRef(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const coupleRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLParagraphElement | null>(null);
  const openingRef = useRef<HTMLDivElement | null>(null);
  const bobRaf = useRef<number | null>(null);
  const triggerRef = useRef<{ kill: () => void } | null>(null);

  const useMobile = viewport.w <= 1200 || tier === "low";
  const isNarrow = viewport.w < 768;

  const layers = useMemo(() => {
    const list = scene.layers.map((l) => resolveLayer(l, viewport.w, useMobile));
    // Include >=5 decorative s1 layers (mist, temple, urns, torans) on mobile while keeping <=700KB budget.
    const slim =
      tier === "low"
        ? list.filter((x) => {
            const g = x.layer.group;
            if (g === "s1") {
              return (
                x.layer.src.includes("s1-sky") ||
                x.layer.src.includes("s1-temple") ||
                x.layer.src.includes("s1-mist")
              );
            }
            return g === "s2";
          })
        : list;
    return slim;
  }, [scene.layers, tier, useMobile, viewport.w]);

  const s1Layers = layers.filter((l) => l.layer.group === "s1");
  const s2Plate = layers.find(
    (l) => l.layer.group === "s2" && l.layer.src.includes("s2-approach"),
  );
  const s2Mist = layers.find(
    (l) => l.layer.group === "s2" && l.layer.src.includes("mist"),
  );
  const couple = layers.find(
    (l) => l.layer.group === "s2" && l.layer.src.includes("couple"),
  );

  useEffect(() => {
    const isReal =
      typeof navigator !== "undefined" &&
      !(navigator as Navigator & { webdriver?: boolean }).webdriver;
    if (!isReal) return;
    const t = window.setTimeout(() => setParticlesAllowed(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const arm = async () => {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      if (cancelled) return;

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
          const dollyT = smoothstep01(clamp01(p / 0.45));
          const namesFadeT = smoothstep01(clamp01((p - 0.18) / 0.14));
          const crossT = smoothstep01(clamp01((p - 0.34) / 0.22));
          const titleFadeT = smoothstep01(clamp01((p - 0.42) / 0.18));
          const walkT = smoothstep01(clamp01((p - 0.45) / 0.55));

          // Continuity: never fade the outgoing scene out.
          root.style.opacity = "1";
          if (p > 0.2 && !loadS2Ref.current) {
            loadS2Ref.current = true;
            setLoadS2(true);
          }

          if (s1Ref.current) {
            const scale = lerp(1, 1.35, dollyT);
            const yPct = lerp(0, -8, dollyT);
            s1Ref.current.style.transform = `translate3d(0, ${yPct}%, 0) scale(${scale})`;
            s1Ref.current.style.opacity = String(1 - crossT);
          }

          if (s2Ref.current) {
            s2Ref.current.style.opacity = String(crossT);
            const s2Scale = lerp(1.06, 1, crossT);
            s2Ref.current.style.transform = `scale(${s2Scale})`;
          }

          if (coupleRef.current) {
            const yPct = lerp(6, -4, walkT);
            const scale = lerp(1, 0.86, walkT);
            coupleRef.current.dataset.walkY = String(yPct);
            coupleRef.current.dataset.walkScale = String(scale);
            coupleRef.current.style.opacity = String(crossT);
            if (!bobRaf.current) {
              coupleRef.current.style.transform = `translate3d(-50%, ${yPct}%, 0) scale(${scale})`;
            }
          }

          if (titleRef.current) {
            titleRef.current.style.opacity = String(titleFadeT);
          }

          if (openingRef.current) {
            // D13: Fade opening names to 0 strictly before courtyard plate reaches 50% opacity.
            openingRef.current.style.opacity = String(1 - namesFadeT);
          }
        },
        onEnter: () => {
          if (s1Ref.current) s1Ref.current.style.willChange = "transform, opacity";
          if (s2Ref.current) s2Ref.current.style.willChange = "transform, opacity";
          if (coupleRef.current) coupleRef.current.style.willChange = "transform, opacity";
        },
        onLeave: () => {
          if (s1Ref.current) s1Ref.current.style.willChange = "";
          if (s2Ref.current) s2Ref.current.style.willChange = "";
          if (coupleRef.current) coupleRef.current.style.willChange = "";
        },
        onLeaveBack: () => {
          if (s1Ref.current) s1Ref.current.style.willChange = "";
          if (s2Ref.current) s2Ref.current.style.willChange = "";
          if (coupleRef.current) coupleRef.current.style.willChange = "";
        },
      });
    };

    const hasEnvelope = Boolean(document.querySelector('[data-envelope-overlay="1"]'));
    let onUnlock: (() => void) | null = null;
    if (hasEnvelope) {
      onUnlock = () => {
        window.removeEventListener("kalash:envelope-opening", onUnlock!);
        window.removeEventListener("kalash:envelope-done", onUnlock!);
        void arm();
      };
      window.addEventListener("kalash:envelope-opening", onUnlock, { once: true });
      window.addEventListener("kalash:envelope-done", onUnlock, { once: true });
    } else {
      void arm();
    }

    return () => {
      cancelled = true;
      if (onUnlock) {
        window.removeEventListener("kalash:envelope-opening", onUnlock);
        window.removeEventListener("kalash:envelope-done", onUnlock);
      }
      triggerRef.current?.kill?.();
      triggerRef.current = null;
    };
  }, [scene.durationVh, layers]);

  // Couple bob loop (±1.5px, 1.1s) — starts only once envelope opens (saves initial main-thread idle).
  useEffect(() => {
    if (tier === "low" || reduce) return;
    const startLoop = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const el = coupleRef.current;
        if (el) {
          const walkY = Number(el.dataset.walkY ?? "6");
          const walkScale = Number(el.dataset.walkScale ?? "1");
          const t = ((now - start) % 1100) / 1100;
          const bob = Math.sin(t * Math.PI * 2) * 1.5;
          el.style.transform = `translate3d(-50%, calc(${walkY}% + ${bob}px), 0) scale(${walkScale})`;
        }
        bobRaf.current = requestAnimationFrame(tick);
      };
      bobRaf.current = requestAnimationFrame(tick);
    };

    const hasEnvelope = Boolean(document.querySelector('[data-envelope-overlay="1"]'));
    let onUnlock: (() => void) | null = null;
    if (hasEnvelope) {
      onUnlock = () => startLoop();
      window.addEventListener("kalash:envelope-done", onUnlock, { once: true });
    } else {
      startLoop();
    }
    return () => {
      if (onUnlock) window.removeEventListener("kalash:envelope-done", onUnlock);
      if (bobRaf.current) cancelAnimationFrame(bobRaf.current);
      bobRaf.current = null;
    };
  }, [reduce, tier]);

  // Couple height: 0.40H desk / 0.30H mob
  const coupleH = viewport.h * (isNarrow ? 0.3 : 0.4);
  const coupleAspect = couple
    ? couple.w / Math.max(1, couple.h)
    : 700 / 926;
  const coupleW = coupleH * coupleAspect;

  return (
    <section
      ref={rootRef}
      data-cinematic-scene="approach"
      className="theme-royal-temple relative h-[100vh] w-full overflow-hidden"
      style={{
        opacity: 1,
        backgroundColor: "#E9D5EA",
        backgroundImage: `url("${ROYAL_TEMPLE_HERO_LQIP}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      aria-label="Approach to the temple"
    >
      {/* S1 dolly group */}
      <div
        ref={s1Ref}
        className="absolute inset-0 origin-center"
        style={{ transformOrigin: "50% 60%" }}
      >
        {s1Layers.map(({ layer, src, w, h, isScenePlate }) => {
          const pos = anchorPosition(layer.anchor);
          const fullBleed = isScenePlate;
          const isMist = layer.src.includes("mist");
          const isBackMist = layer.src.includes("mist-back");
          const isTemple = layer.src.includes("s1-temple");
          const mistRatioW = useMobile && layer.refWMobile ? layer.refWMobile : layer.refW;
          const mistRatioH = useMobile && layer.refHMobile ? layer.refHMobile : layer.refH;
          const mistStyle = isMist
            ? {
                left: 0,
                right: 0,
                bottom: isBackMist ? "10%" : "-2%",
                width: "100%",
                height: "auto",
                aspectRatio: `${mistRatioW} / ${mistRatioH}`,
                opacity: isBackMist ? 0.75 : 0.65,
                maskImage: "linear-gradient(180deg, transparent 0%, black 42%, black 100%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, transparent 0%, black 42%, black 100%)",
              }
            : null;
          // Art preview: mobile temple ~102% viewport width, bottom-aligned (no crop).
          const templeStyle = isTemple
            ? isNarrow
              ? {
                  left: "50%",
                  bottom: "-1%",
                  width: "102%",
                  height: "auto",
                  aspectRatio: `${layer.refWMobile ?? layer.refW} / ${layer.refHMobile ?? layer.refH}`,
                  transform: "translateX(-50%)",
                }
              : {
                  left: "50%",
                  bottom: "-3%",
                  width: "42%",
                  height: "auto",
                  aspectRatio: `${layer.refW} / ${layer.refH}`,
                  transform: "translateX(-50%)",
                }
            : null;
          return (
            <div
              key={src + layer.z}
              className="pointer-events-none absolute"
              style={{
                zIndex: layer.z,
                ...(fullBleed
                  ? { inset: 0, width: "100%", height: "100%" }
                  : mistStyle
                    ? mistStyle
                    : templeStyle
                      ? templeStyle
                      : {
                          width: w,
                          height: h,
                          left: pos.left,
                          top: pos.top,
                          transform: pos.transform,
                        }),
              }}
            >
              {fullBleed ? (
                <ResponsiveArt
                  src={src}
                  alt={layer.alt}
                  widths={
                    useMobile
                      ? // Force the 640w plate on phones (dpr=2 would otherwise pick 1080).
                        [640, 640]
                      : [1080, 2560]
                  }
                  sizes={useMobile ? "390px" : "100vw"}
                  priority={layer.src.includes("s1-sky") || isTemple}
                  lazy={!(layer.src.includes("s1-sky") || isTemple)}
                  fill
                  objectFit="cover"
                />
              ) : (
                <ResponsiveArt
                  src={src}
                  alt={layer.alt}
                  widths={(() => {
                    if (isTemple) return useMobile ? [540, 540] : [820, 1100];
                    const m = src.match(/-(\d+)w\./);
                    const wTok = m ? Number(m[1]) : useMobile ? 640 : 1080;
                    return [wTok, wTok] as [number, number];
                  })()}
                  sizes={isTemple ? (isNarrow ? "400px" : "42vw") : isMist ? "100vw" : "45vw"}
                  priority={isTemple || isMist}
                  lazy={!(isTemple || isMist)}
                  width={Math.max(1, Math.round(isTemple ? (isNarrow ? viewport.w * 1.02 : viewport.w * 0.42) : isMist ? viewport.w : w))}
                  height={Math.max(1, Math.round(isTemple ? ((isNarrow ? viewport.w * 1.02 : viewport.w * 0.42) * h) / Math.max(1, w) : isMist ? (viewport.w * mistRatioH) / Math.max(1, mistRatioW) : h))}
                  objectFit="contain"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Opening sky-band titles — stay in top 25% after Darshan ends */}
      <div
        ref={openingRef}
        className="pointer-events-none absolute left-0 right-0 z-20 px-6 text-center"
        style={{
          top: "max(114px, 14svh)",
          maxHeight: "28%",
          textShadow: "0 1px 12px rgba(255, 246, 229, 0.9), 0 0 24px rgba(255, 246, 229, 0.75)",
        }}
      >
        <p
          className="rt-hindi"
          style={{
            color: "#9C5A2E",
            fontSize: isNarrow ? 14 : 15,
            marginBottom: 8,
          }}
        >
          {t("rt.hero.shri")}
        </p>
        <p
          className="rt-eyebrow"
          style={{
            color: "#8C6A2E",
            fontSize: 13,
            letterSpacing: isNarrow ? "0.2em" : "0.26em",
            marginBottom: 6,
          }}
        >
          {t("rt.hero.together")}
        </p>
        {wedding.heroPhotoUrl && !wedding.heroPhotoUrl.includes("s2-couple-") && (
          <div
            className="mx-auto mb-3 overflow-hidden border-2 border-[#C99A3B] bg-[#FFF8EA] shadow-lg"
            style={{
              width: isNarrow ? 112 : 144,
              height: isNarrow ? 136 : 176,
              borderRadius: "999px 999px 16px 16px",
            }}
          >
            <Image
              src={wedding.heroPhotoUrl}
              alt={`${wedding.groomName} & ${wedding.brideName}`}
              width={144}
              height={176}
              unoptimized
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <p
          style={{
            fontFamily: "var(--font-cormorant), serif",
            fontWeight: 500,
            color: theme.brown,
            fontSize: isNarrow ? "clamp(2.2rem, 16.5vw, 3.4rem)" : "clamp(3.2rem, 9vh, 7rem)",
            lineHeight: 0.92,
            textShadow: "0 1px 0 rgba(255,241,193,.35)",
          }}
        >
          {wedding.groomName}
        </p>
        <p
          className="rt-script"
          style={{
            color: "#9C7531",
            fontSize: isNarrow ? "clamp(1.2rem, 9vw, 1.9rem)" : "clamp(1.8rem, 5vh, 3.5rem)",
            lineHeight: 1,
            marginTop: -2,
          }}
        >
          {t("rt.hero.weds")}
        </p>
        <p
          style={{
            fontFamily: "var(--font-cormorant), serif",
            fontWeight: 500,
            color: theme.brown,
            fontSize: isNarrow ? "clamp(2.2rem, 16.5vw, 3.4rem)" : "clamp(3.2rem, 9vh, 7rem)",
            lineHeight: 0.92,
            textShadow: "0 1px 0 rgba(255,241,193,.35)",
          }}
        >
          {wedding.brideName}
        </p>
        <p
          style={{
            fontFamily: "var(--font-cormorant), serif",
            fontStyle: "italic",
            color: theme.brown,
            fontSize: isNarrow ? 17 : 19,
            marginTop: 10,
          }}
        >
          {formatWeddingDate(wedding.weddingDate, lang)}
          {wedding.venueAddress || wedding.venueName
            ? ` · ${(wedding.venueAddress || wedding.venueName || "").split(",")[0]}`
            : ""}
        </p>
      </div>

      {/* S2 approach — deferred until scrub so first-load stays on dawn plate only */}
      <div ref={s2Ref} className="absolute inset-0 opacity-0">
        {loadS2 && s2Plate && (
          <div className="absolute inset-0">
            <Image
              src={s2Plate.src}
              alt={s2Plate.layer.alt}
              unoptimized
              sizes="100vw"
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
        )}
        {loadS2 && s2Mist && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] opacity-40"
            style={{
              maskImage: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.4) 48%, black 100%)",
              WebkitMaskImage:
                "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.4) 48%, black 100%)",
            }}
          >
            <Image
              src={s2Mist.src}
              alt=""
              aria-hidden
              unoptimized
              sizes="100vw"
              fill
              style={{ objectFit: "cover", objectPosition: "bottom" }}
            />
          </div>
        )}
        {loadS2 && couple && (
          <div
            ref={coupleRef}
            className="absolute pointer-events-none"
            style={{
              left: "50%",
              bottom: isNarrow ? "7%" : "4%",
              width: coupleW,
              height: coupleH,
              transform: "translate3d(-50%, 6%, 0) scale(1)",
              zIndex: 12,
            }}
            data-walk-y="6"
            data-walk-scale="1"
          >
            <Image
              src={couple.src}
              alt={couple.layer.alt}
              unoptimized
              sizes="(max-width: 768px) 60vw, 30vw"
              width={Math.round(coupleW)}
              height={Math.round(coupleH)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        )}
      </div>

      <p
        ref={titleRef}
        className="pointer-events-none absolute z-20 opacity-0"
        style={{
          fontFamily: "var(--font-cormorant), serif",
          fontStyle: "italic",
          fontWeight: 600,
          color: "#4A0E1E",
          fontSize: isNarrow ? "1.3rem" : "2rem",
          lineHeight: 1.2,
          top: isNarrow ? "max(124px, 15svh)" : "max(128px, 15svh)",
          left: "50%",
          transform: "translateX(-50%)",
          textAlign: "center",
          width: "max-content",
          maxWidth: "min(90vw, 680px)",
          padding: isNarrow ? "8px 18px" : "10px 28px",
          borderRadius: 9999,
          background: "rgba(255, 246, 229, 0.88)",
          border: "1px solid rgba(184, 128, 26, 0.35)",
          boxShadow: "0 8px 24px rgba(74, 14, 30, 0.14)",
          backdropFilter: "blur(8px)",
        }}
      >
        {t("rt.approach.subtitle")}
      </p>

      {!reduce && !disabledParticles && particlesAllowed && (
        <FallingPetalsCanvas />
      )}
    </section>
  );
}
