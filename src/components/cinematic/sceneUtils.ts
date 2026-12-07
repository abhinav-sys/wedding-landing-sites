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
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return viewport;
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
  return {
    layer,
    src,
    w: refW * scale,
    h: refH * scale,
    isScenePlate: layer.src.includes("/scenes/") || Boolean(layer.srcMobile?.includes("/scenes/")),
  };
}
