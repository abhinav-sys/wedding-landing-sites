"use client";

import { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { CelebrateParticles } from "@/components/effects/CelebrateParticles";
import type { PerfTier } from "@/lib/perf";
import type { WeddingData } from "@/lib/schema";
import type { SceneConfig } from "@/lib/scenes";
import type { ThemeTokens } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";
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
  const reduce = useReducedMotion();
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
    if (tier === "low") {
      // Keep sky, temple, approach plate, couple for low tier.
      return list.filter((x) => {
        const g = x.layer.group;
        if (g === "s1") {
          return (
            x.layer.src.includes("s1-sky") ||
            x.layer.src.includes("s1-temple") ||
            x.layer.src.includes("s1-mist-front")
          );
        }
        return g === "s2";
      });
    }
    return list;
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
        scrub: 0.6,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          const dollyT = smoothstep01(clamp01(p / 0.45));
          const crossT = smoothstep01(clamp01((p - 0.35) / 0.2));
          const walkT = smoothstep01(clamp01((p - 0.45) / 0.55));

          // Stay fully visible for most of the pin; only soft-exit near the end.
          const fadeOutT = clamp01((p - 0.88) / 0.12);
          const sceneOpacity = p > 0.88 ? 1 - smoothstep01(fadeOutT) : 1;
          root.style.opacity = String(sceneOpacity);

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
            titleRef.current.style.opacity = String(crossT * sceneOpacity);
          }

          if (openingRef.current) {
            // Keep names/date in the sky band through s1; fade as courtyard crossfade starts.
            const openOpacity = (1 - crossT) * sceneOpacity;
            openingRef.current.style.opacity = String(openOpacity);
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
    })();

    return () => {
      cancelled = true;
      triggerRef.current?.kill?.();
      triggerRef.current = null;
    };
  }, [scene.durationVh, layers]);

  // Couple bob loop (±1.5px, 1.1s) — high tier only.
  useEffect(() => {
    if (tier === "low" || reduce) return;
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
    return () => {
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
      style={{ opacity: 1, background: "#1a0f0a" }}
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
          const fullBleed = isScenePlate || layer.src.includes("mist");
          const isTemple = layer.src.includes("s1-temple");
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
                <Image
                  src={src}
                  alt={layer.alt}
                  unoptimized
                  priority
                  sizes="100vw"
                  fill
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <Image
                  src={src}
                  alt={layer.alt}
                  unoptimized
                  priority
                  sizes="100vw"
                  width={Math.max(1, Math.round(isTemple ? (isNarrow ? viewport.w * 1.02 : viewport.w * 0.42) : w))}
                  height={Math.max(1, Math.round(isTemple ? ((isNarrow ? viewport.w * 1.02 : viewport.w * 0.42) * h) / Math.max(1, w) : h))}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Opening sky-band titles — stay in top 25% after Darshan ends */}
      <div
        ref={openingRef}
        className="pointer-events-none absolute left-0 right-0 z-20 px-4 text-center"
        style={{
          top: isNarrow ? "12%" : "4.5%",
          maxHeight: "25%",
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
          ॥ श्री गणेशाय नमः ॥
        </p>
        <p
          className="rt-eyebrow"
          style={{
            color: "#8C6A2E",
            fontSize: isNarrow ? 9 : 11,
            letterSpacing: isNarrow ? "0.22em" : "0.32em",
            marginBottom: 6,
          }}
        >
          {isNarrow ? "Together with our families" : "Together with their families"}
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
          weds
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
          {formatWeddingDate(wedding.weddingDate)}
          {wedding.venueAddress || wedding.venueName
            ? ` · ${(wedding.venueAddress || wedding.venueName || "").split(",")[0]}`
            : ""}
        </p>
      </div>

      {/* S2 approach */}
      <div ref={s2Ref} className="absolute inset-0 opacity-0">
        {s2Plate && (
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
        {s2Mist && (
          <div className="absolute inset-x-0 bottom-0 h-[45%] opacity-60">
            <Image
              src={s2Mist.src}
              alt=""
              unoptimized
              sizes="100vw"
              fill
              style={{ objectFit: "cover", objectPosition: "bottom" }}
            />
          </div>
        )}
        {couple && (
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
          fontWeight: 500,
          color: theme.parchment ?? "#F3E7D3",
          fontSize: isNarrow ? "1.35rem" : "2.25rem",
          lineHeight: 1.15,
          textShadow: "0 2px 16px rgba(0,0,0,.35)",
          ...(isNarrow
            ? { top: "3%", left: "50%", transform: "translateX(-50%)", textAlign: "center", width: "90%" }
            : { top: "30%", left: "4%", textAlign: "left", maxWidth: "38%" }),
        }}
      >
        Two families, one journey
      </p>

      {tier === "high" &&
        !disabledParticles &&
        typeof navigator !== "undefined" &&
        !(navigator as Navigator & { webdriver?: boolean }).webdriver && (
        <CelebrateParticles theme={theme} maxCount={14} />
      )}
    </section>
  );
}
