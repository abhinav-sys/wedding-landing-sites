"use client";

import { useEffect, useState } from "react";
import type { SceneLayer } from "@/lib/scenes";

export const BASE_DESKTOP_W = 2560;
export const BASE_MOBILE_W = 1080;

export function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function anchorPosition(anchor: SceneLayer["anchor"]) {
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

export function useViewport() {
  // Mobile-first default so first paint never requests 2560w plates before measure.
  const [viewport, setViewport] = useState({ w: 390, h: 844 });

  useEffect(() => {
    const sync = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      setViewport((prev) => {
        // Ignore small vertical resizes on mobile (iOS/Android URL bar collapse/expand)
        // so scrolling doesn't re-render pinned scenes or recreate ScrollTriggers mid-flick.
        if (nextW === prev.w && nextW < 1024 && Math.abs(nextH - prev.h) < 180) {
          return prev;
        }
        return prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH };
      });
    };
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  return viewport;
}

let scrollTriggerConfigured = false;
let refreshTimer: number | null = null;

export function isPreviewMode(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("preview") === "1";
}

/** Lazy-load GSAP + ScrollTrigger with iOS mobile-resize stabilization. */
export async function loadScrollTrigger() {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  if (!scrollTriggerConfigured) {
    scrollTriggerConfigured = true;
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  return { gsap, ScrollTrigger };
}

/** Coalesce bursty ScrollTrigger.refresh() calls so fast scroll never triggers refresh storms. */
export function scheduleScrollTriggerRefresh(ScrollTrigger: { refresh: () => void }, delayMs = 120) {
  if (typeof window === "undefined") return;
  if (refreshTimer !== null) window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    refreshTimer = null;
    ScrollTrigger.refresh();
  }, delayMs);
}

export function resolveLayer(
  layer: SceneLayer,
  viewportW: number,
  useMobile: boolean,
) {
  const mobile = useMobile && layer.srcMobile && layer.refWMobile && layer.refHMobile;
  const src = mobile ? layer.srcMobile! : layer.src;
  const refW = mobile ? layer.refWMobile! : layer.refW;
  const refH = mobile ? layer.refHMobile! : layer.refH;
  const baseW = mobile ? BASE_MOBILE_W : BASE_DESKTOP_W;
  const scale = viewportW / baseW;
  /** Two srcset widths: mobile prefers 640/1080 (or layer width + next), desktop 1080/2560. */
  const srcWidths: [number, number] = mobile
    ? ([Math.min(640, refW), Math.max(refW, 1080)] as [number, number])
    : ([1080, Math.max(refW, 1600)] as [number, number]);
  return {
    layer,
    src,
    w: refW * scale,
    h: refH * scale,
    isScenePlate: layer.src.includes("/scenes/") || Boolean(layer.srcMobile?.includes("/scenes/")),
    srcWidths,
    isMobile: Boolean(mobile),
  };
}
