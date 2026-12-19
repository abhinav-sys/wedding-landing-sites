"use client";

import { useEffect, useMemo, useRef } from "react";
import { useInvite } from "@/lib/invite";
import type { PerfTier } from "@/lib/perf";
import type { WeddingData } from "@/lib/schema";
import type { SceneConfig, SceneLayer } from "@/lib/scenes";
import { formatWeddingDate } from "@/lib/utils";
import { ResponsiveArt } from "./ResponsiveArt";
import { isPreviewMode, loadScrollTrigger, useViewport } from "./sceneUtils";

const BASE_DESKTOP_W = 2560;
const BASE_MOBILE_W = 1080;

function anchorPosition(anchor: SceneLayer["anchor"]) {
  switch (anchor) {
    case "center":
      return { left: "50%", top: "50%", transform: "translate(-50%,-50%)" };
    case "top":
      return { left: "50%", top: "0%", transform: "translateX(-50%)" };
    case "bottom":
      return { left: "50%", top: "100%", transform: "translate(-50%,-100%)" };
    case "left":
      return { left: "0%", top: "50%", transform: "translateY(-50%)" };
    case "right":
      return { left: "100%", top: "50%", transform: "translate(-100%,-50%)" };
    case "top-left":
      return { left: "0%", top: "0%", transform: "none" };
    case "top-right":
      return { left: "100%", top: "0%", transform: "translateX(-100%)" };
    case "bottom-left":
      return { left: "0%", top: "100%", transform: "translateY(-100%)" };
    case "bottom-right":
      return { left: "100%", top: "100%", transform: "translate(-100%,-100%)" };
    default:
      return { left: "50%", top: "50%", transform: "translate(-50%,-50%)" };
  }
}

export function Scene({
  scene,
  index,
  tier,
  wedding,
}: {
  scene: SceneConfig;
  index: number;
  tier: PerfTier;
  wedding?: WeddingData;
}) {
  const viewport = useViewport();
  const { t, lang } = useInvite();
  const sceneRef = useRef<HTMLElement | null>(null);
  const layerInnerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const triggerRef = useRef<{ kill: () => void } | null>(null);

  const orderedLayers = useMemo(() => {
    return [...scene.layers].sort((a, b) => a.z - b.z);
  }, [scene.layers]);

  const layersToRender = orderedLayers;

  const shouldUseMobileVariant = useMemo(() => {
    return viewport.w <= 1200 || tier === "low";
  }, [tier, viewport.w]);

  const isNarrow = viewport.w < 768;

  const sceneLayers = useMemo(() => {
    return layersToRender.map((layer) => {
      const useMobile = shouldUseMobileVariant && layer.srcMobile && layer.refWMobile && layer.refHMobile;
      const src = useMobile ? layer.srcMobile! : layer.src;
      const refW = useMobile ? layer.refWMobile! : layer.refW;
      const refH = useMobile ? layer.refHMobile! : layer.refH;
      const baseW = useMobile ? BASE_MOBILE_W : BASE_DESKTOP_W;

      const scale = viewport.w / baseW;
      const w = refW * scale;
      const h = refH * scale;

      return { layer, src, w, h };
    });
  }, [layersToRender, shouldUseMobileVariant, viewport.w]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { ScrollTrigger } = await loadScrollTrigger();
      if (cancelled) return;

      const root = sceneRef.current;
      if (!root) return;

      const layerInners = layerInnerRefs.current;

      triggerRef.current?.kill?.();

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const applyProgress = (progress: number) => {
        // Keep pinned section visible; let ScrollTrigger own root's transform for pin positioning.
        root.style.opacity = "1";
        root.style.clipPath = "none";

        sceneLayers.forEach((sl, i) => {
          const el = layerInners[i];
          if (!el) return;

          if (reduceMotion) {
            el.style.transform = `translate3d(0,0,0) scale(1)`;
            return;
          }

          const y = sl.layer.depth * progress * -120;
          const s = 1 + Math.abs(sl.layer.depth) * 0.08 * progress;
          el.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
        });
      };

      const isMobile = window.innerWidth < 768;
      if (isPreviewMode()) {
        applyProgress(0.5);
        return;
      }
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
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
      });
    })();

    return () => {
      cancelled = true;
      triggerRef.current?.kill?.();
      triggerRef.current = null;
    };
  }, [scene.id, scene.durationVh, tier, index, sceneLayers, viewport.w]);

  const dateLine = wedding
    ? `${formatWeddingDate(wedding.weddingDate, lang)}${wedding.weddingTime ? ` · ${wedding.weddingTime}` : ""}`
    : "";

  const sceneBg =
    scene.id === "mandap"
      ? "#F9DCC6"
      : scene.id === "lotus-pond"
        ? "#E9D5EA"
        : "#FFF6E5";

  return (
    <section
      ref={sceneRef}
      className="theme-royal-temple"
      style={{
        position: "relative",
        height: "100svh",
        width: "100%",
        overflow: "hidden",
        opacity: 1,
        background: sceneBg,
        zIndex: index + 1,
      }}
      aria-label={
        scene.id === "mandap"
          ? "Mandap ceremony"
          : scene.id === "lotus-pond"
            ? "Lotus pond blessing"
            : undefined
      }
      data-cinematic-scene={scene.id}
      data-scene={scene.id}
      data-protected-rects={scene.protectedRects ? JSON.stringify(scene.protectedRects) : undefined}
    >
      {sceneLayers.map(({ layer, src, w, h }, i) => {
        const isPlate = layer.src.includes("/scenes/");
        const pos = anchorPosition(layer.anchor);
        const isMandapForeground =
          isNarrow && scene.id === "mandap" && !isPlate;
        const boxStyle = isPlate
          ? { inset: 0, width: "100%", height: "100%", zIndex: layer.z, pointerEvents: "none" as const }
          : {
              position: "absolute" as const,
              width: `${w}px`,
              height: `${h}px`,
              zIndex: layer.z,
              left: pos.left,
              top: isMandapForeground ? "64%" : pos.top,
              transform: pos.transform,
              pointerEvents: "none" as const,
            };
        return (
          <div
            key={layer.src + layer.z}
            style={
              isPlate
                ? { position: "absolute", ...boxStyle }
                : boxStyle
            }
          >
            <div
              ref={(el) => {
                layerInnerRefs.current[i] = el;
              }}
              style={{ width: "100%", height: "100%" }}
            >
              <ResponsiveArt
                src={src}
                alt={layer.alt}
                // Only advertise the on-disk width token — do not invent missing *-640w paths.
                widths={(() => {
                  const m = src.match(/-(\d+)w\./);
                  const wTok = m ? Number(m[1]) : shouldUseMobileVariant ? 1080 : 1600;
                  return [wTok, wTok] as [number, number];
                })()}
                sizes="100vw"
                priority={false}
                lazy={false}
                fill={isPlate}
                width={isPlate ? undefined : Math.max(1, Math.round(w))}
                height={isPlate ? undefined : Math.max(1, Math.round(h))}
                objectFit={isPlate ? "cover" : "contain"}
              />
            </div>
          </div>
        );
      })}

      {scene.id === "mandap" && (
        <div
          className="rt-container--narrow pointer-events-none absolute inset-x-0 z-20 text-center"
          style={{ top: "var(--rt-top-safe)" }}
        >
          <div
            className="mx-auto inline-block rounded-[28px] px-[var(--rt-card-pad)] py-[var(--rt-s4)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,246,229,.94), rgba(255,246,229,.78))",
              boxShadow: "0 12px 34px rgba(74,14,30,.16)",
            }}
          >
            <p className="rt-eyebrow" style={{ color: "#4A0E1E" }}>
              {t("rt.mandap.eyebrow")}
            </p>
            <h2 className="rt-h2 mt-[var(--rt-gap-eye)]" style={{ fontStyle: "italic" }}>
              {t("rt.mandap.title")}
            </h2>
            {dateLine && (
              <p className="rt-lead mt-[var(--rt-gap-sub)]" style={{ color: "#6E1F2A" }}>
                {dateLine}
              </p>
            )}
          </div>
        </div>
      )}

      {scene.id === "lotus-pond" && (
        <div
          className="rt-container--narrow absolute inset-x-0 z-20 text-center"
          style={{ top: "var(--rt-top-safe)" }}
        >
          <div
            className="pointer-events-none mx-auto inline-block rounded-[28px] px-[var(--rt-card-pad)] py-[var(--rt-s4)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,246,229,.94), rgba(255,246,229,.78))",
              boxShadow: "0 12px 34px rgba(74,14,30,.16)",
            }}
          >
            <p className="rt-eyebrow" style={{ color: "#4A0E1E" }}>
              {t("rt.lotus.eyebrow")}
            </p>
            <h2 className="rt-h2 mt-[var(--rt-gap-eye)]" style={{ fontStyle: "italic" }}>
              {t("rt.lotus.title")}
            </h2>
          </div>
          <a
            href="#rsvp"
            className="rt-pill-primary pointer-events-auto mt-[var(--rt-gap-sub)] min-h-[48px] px-7"
          >
            {t("rt.lotus.cta")}
          </a>
        </div>
      )}
    </section>
  );
}
