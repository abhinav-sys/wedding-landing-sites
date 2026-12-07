"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PerfTier } from "@/lib/perf";
import type { SceneConfig, SceneLayer } from "@/lib/scenes";
import Image from "next/image";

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
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });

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
}: {
  scene: SceneConfig;
  index: number;
  tier: PerfTier;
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
    // "Small screens" / "low tier": prefer the smaller variant to keep memory + paint costs low.
    return viewport.w <= 1200 || tier === "low";
  }, [tier, viewport.w]);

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
      await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      if (cancelled) return;
      // Ensure ScrollTrigger reads fresh layout after we render images.
      ScrollTrigger.refresh();

      const root = sceneRef.current;
      if (!root) return;

      const layerInners = layerInnerRefs.current;

      // Kill any previous trigger for this Scene before creating a new one.
      triggerRef.current?.kill?.();

      triggerRef.current = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: `+=${scene.durationVh}vh`,
        scrub: 0.6,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const progress = self.progress; // 0..1

          const fadeInT = clamp01(progress / 0.25);
          const fadeOutT = clamp01((progress - 0.75) / 0.25);

          const opacity =
            progress < 0.25
              ? smoothstep01(fadeInT)
              : progress > 0.75
                ? 1 - smoothstep01(fadeOutT)
                : 1;

          const sceneScale =
            progress < 0.25
              ? 1.06 - 0.06 * smoothstep01(fadeInT)
              : progress > 0.75
                ? 1 + 0.18 * smoothstep01(fadeOutT)
                : 1;

          root.style.opacity = String(opacity);
          root.style.transform = `scale(${sceneScale})`;

          sceneLayers.forEach((sl, i) => {
            const el = layerInners[i];
            if (!el) return;
            el.style.opacity = String(opacity);

            if (tier === "low") {
              el.style.transform = `translate3d(0,0,0) scale(1)`;
              return;
            }

            const y = sl.layer.depth * progress * -120;
            const s = 1 + Math.abs(sl.layer.depth) * 0.08 * progress;
            el.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
          });
        },
        onEnter: () => {
          // Help the browser avoid expensive re-layouts during heavy scrolling.
          sceneLayers.forEach((_, i) => {
            const el = layerInners[i];
            if (!el) return;
            el.style.willChange = "transform, opacity";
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

  return (
    <section
      ref={sceneRef}
      style={{
        position: "relative",
        height: "100vh",
        width: "100%",
        overflow: "hidden",
        opacity: 0,
      }}
      aria-hidden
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
              <Image
                src={src}
                alt={layer.alt}
                unoptimized
                priority={index === 0}
                sizes="100vw"
                width={Math.max(1, Math.round(w))}
                height={Math.max(1, Math.round(h))}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit,
                }}
              />
            </div>
          </div>
        );
      })}
    </section>
  );
}

