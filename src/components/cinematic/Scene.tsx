"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PerfTier } from "@/lib/perf";
import type { WeddingData } from "@/lib/schema";
import type { SceneConfig, SceneLayer } from "@/lib/scenes";
import { formatWeddingDate } from "@/lib/utils";
import { ResponsiveArt } from "./ResponsiveArt";

const BASE_DESKTOP_W = 2560;
const BASE_MOBILE_W = 1080;

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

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

function useViewport() {
  const [viewport, setViewport] = useState({ w: 390, h: 844 });

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return viewport;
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
  const sceneRef = useRef<HTMLElement | null>(null);
  const layerInnerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const triggerRef = useRef<{ kill: () => void } | null>(null);

  const orderedLayers = useMemo(() => {
    return [...scene.layers].sort((a, b) => a.z - b.z);
  }, [scene.layers]);

  const layersToRender = useMemo(() => {
    if (tier === "low") return orderedLayers.slice(0, 3);
    return orderedLayers;
  }, [orderedLayers, tier]);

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
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const root = sceneRef.current;
      if (!root) return;

      const layerInners = layerInnerRefs.current;

      triggerRef.current?.kill?.();

      const applyProgress = (progress: number) => {
        // Incoming scenes wipe/fade in; outgoing scenes never fade out (continuity rule).
        const enterT = index === 0 ? 1 : smoothstep01(clamp01(progress / 0.12));
        const opacity = Math.max(index === 0 ? 1 : 0.15, enterT);

        // Soft zoom while fully visible only — max 1.08, no exit zoom-to-black.
        const sceneScale = 1 + 0.08 * smoothstep01(progress);

        root.style.opacity = String(opacity);
        root.style.transform = `scale(${sceneScale})`;
        if (enterT < 1) {
          const wipe = Math.round((1 - enterT) * 100);
          root.style.clipPath = `inset(${wipe}% 0 0 0)`;
        } else {
          root.style.clipPath = "inset(0)";
        }

        sceneLayers.forEach((sl, i) => {
          const el = layerInners[i];
          if (!el) return;

          if (tier === "low") {
            el.style.transform = `translate3d(0,0,0) scale(1)`;
            return;
          }

          const y = sl.layer.depth * progress * -120;
          const s = 1 + Math.abs(sl.layer.depth) * 0.08 * progress;
          el.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
        });
      };

      const isMobile = window.innerWidth < 768;
      triggerRef.current = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: () =>
          "+=" + Math.round(window.innerHeight * scene.durationVh / 100),
        scrub: isMobile ? 0.4 : 0.6,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        fastScrollEnd: true,
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
        onEnter: () => {
          sceneLayers.forEach((_, i) => {
            const el = layerInners[i];
            if (!el) return;
            el.style.willChange = "transform";
          });
        },
        onLeave: () => {
          sceneLayers.forEach((_, i) => {
            const el = layerInners[i];
            if (!el) return;
            el.style.willChange = "";
          });
        },
      });
    })();

    return () => {
      cancelled = true;
      triggerRef.current?.kill?.();
      triggerRef.current = null;
    };
  }, [scene.id, scene.durationVh, tier, index, sceneLayers, viewport.w]);

  const dateLine = wedding
    ? `${formatWeddingDate(wedding.weddingDate)}${wedding.weddingTime ? ` · ${wedding.weddingTime}` : ""}`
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
    >
      {sceneLayers.map(({ layer, src, w, h }, i) => {
        const pos = anchorPosition(layer.anchor);
        const objectFit = layer.src.includes("/scenes/") ? "cover" : "contain";
        return (
          <div
            key={layer.src + layer.z}
            style={{
              position: "absolute",
              width: `${w}px`,
              height: `${h}px`,
              zIndex: layer.z,
              left: pos.left,
              top: pos.top,
              transform: pos.transform,
              pointerEvents: "none",
            }}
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
                lazy
                width={Math.max(1, Math.round(w))}
                height={Math.max(1, Math.round(h))}
                objectFit={objectFit}
              />
            </div>
          </div>
        );
      })}

      {scene.id === "mandap" && (
        <div
          className="pointer-events-none absolute left-0 right-0 z-20 px-4 text-center"
          style={{ top: "max(96px, 14svh)" }}
        >
          <p
            className="rt-eyebrow"
            style={{ color: "#4A0E1E", fontSize: isNarrow ? 10 : 12 }}
          >
            The Sacred Seven Vows
          </p>
          <p
            style={{
              fontFamily: "var(--font-cormorant), serif",
              fontWeight: 600,
              fontStyle: "italic",
              fontSize: isNarrow ? "2rem" : "3rem",
              color: "#4A0E1E",
              marginTop: 6,
              textShadow: "0 1px 12px rgba(255,246,229,.8)",
            }}
          >
            Saat Phere
          </p>
          {dateLine && (
            <p
              style={{
                fontFamily: "var(--font-cormorant), serif",
                fontStyle: "italic",
                fontSize: isNarrow ? 15 : 18,
                color: "#6E1F2A",
                marginTop: 4,
              }}
            >
              {dateLine}
            </p>
          )}
        </div>
      )}

      {scene.id === "lotus-pond" && (
        <div
          className="absolute left-0 right-0 z-20 px-4 text-center"
          style={{ top: "max(96px, 14svh)" }}
        >
          <p
            className="rt-eyebrow pointer-events-none"
            style={{ color: "#4A0E1E", fontSize: isNarrow ? 10 : 12 }}
          >
            With Love, We Await You
          </p>
          <p
            className="pointer-events-none"
            style={{
              fontFamily: "var(--font-cormorant), serif",
              fontWeight: 600,
              fontStyle: "italic",
              fontSize: isNarrow ? "1.875rem" : "2.75rem",
              color: "#4A0E1E",
              margin: "6px 0 14px",
              textShadow: "0 1px 12px rgba(255,246,229,.8)",
            }}
          >
            Will you bless us?
          </p>
          <a
            href="#rsvp"
            className="inline-block rounded-full px-7 py-3 text-xs uppercase tracking-[0.26em]"
            style={{
              fontFamily: "var(--font-marcellus-sc), serif",
              color: "#FFF6DC",
              background: "linear-gradient(180deg,#8A2A36,#6E1F2A)",
              border: "1px solid #D9B35E",
              boxShadow: "0 6px 18px rgba(110,31,42,.35)",
            }}
          >
            RSVP · Kindly Reply
          </a>
        </div>
      )}
    </section>
  );
}
