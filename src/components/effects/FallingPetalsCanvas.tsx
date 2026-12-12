"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/perf";

type Petal = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  w: number;
  h: number;
  alpha: number;
  color: string;
  phase: number;
};

const PALETTE = ["#FCE6A6", "#F4D584", "#E68A7C", "#FFF4DF"];
const PETAL_COUNT = 20;

/**
 * Lightweight 20-petal drifting canvas; pauses requestAnimationFrame offscreen,
 * on hidden tab, and renders nothing when prefers-reduced-motion is enabled.
 */
export function FallingPetalsCanvas() {
  const reduce = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let inView = true;

    const isMobile = window.innerWidth < 768;
    const petalCount = isMobile ? 10 : PETAL_COUNT;

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const dpr = window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, w);
      height = Math.max(1, h);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const petals: Petal[] = Array.from({ length: petalCount }, (_, i) => ({
      x: (Math.random() * width) | 0,
      y: Math.random() * height,
      vx: -0.25 + Math.random() * 0.5,
      vy: 0.45 + Math.random() * 0.65,
      rot: Math.random() * Math.PI * 2,
      vRot: (-0.015 + Math.random() * 0.03),
      w: 7 + (i % 4) * 2,
      h: 4 + (i % 3) * 1.5,
      alpha: 0.45 + Math.random() * 0.35,
      color: PALETTE[i % PALETTE.length],
      phase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    let lastDraw = 0;
    const draw = (now: number) => {
      rafId = null;
      if (!inView || document.visibilityState === "hidden") return;
      if (isMobile && now - lastDraw < 32) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);
      for (const p of petals) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(tick + p.phase) * 0.35;
        p.rot += p.vRot;
        if (p.y > height + 20) {
          p.y = -18;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -16;
        if (p.x < -20) p.x = width + 16;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.w, p.h, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (rafId === null && inView && document.visibilityState === "visible") {
        rafId = window.requestAnimationFrame(draw);
      }
    };
    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const obs =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
              if (inView) start();
              else stop();
            },
            { threshold: 0.02 },
          )
        : null;
    obs?.observe(canvas);

    const onVis = () => {
      if (document.visibilityState === "hidden") stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize);
    start();

    return () => {
      stop();
      obs?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, [reduce]);

  if (reduce) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}
