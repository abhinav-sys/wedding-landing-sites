"use client";

import { useEffect, useRef } from "react";

/** GSAP reveal helper — transform/opacity only; respects reduced motion. */
export function useReveal<T extends HTMLElement>(opts?: {
  y?: number;
  duration?: number;
  stagger?: number;
  childSelector?: string;
  /** ScrollTrigger start; default reveals earlier so mobile cards aren't blank. */
  start?: string;
}) {
  const ref = useRef<T | null>(null);
  const y = opts?.y ?? 40;
  const duration = opts?.duration ?? 0.9;
  const stagger = opts?.stagger ?? 0.12;
  const childSelector = opts?.childSelector;
  const start = opts?.start ?? "top 95%";

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};

    const targets = (): Element[] =>
      childSelector ? Array.from(root.querySelectorAll(childSelector)) : [root];

    // Progressive enhancement: never leave content fully hidden while GSAP loads.
    const initial = targets();
    for (const el of initial) {
      const html = el as HTMLElement;
      if (!html.style.opacity) html.style.opacity = "0.45";
    }

    (async () => {
      let gsapMod: typeof import("gsap");
      let stMod: typeof import("gsap/ScrollTrigger");
      try {
        [gsapMod, stMod] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
      } catch {
        for (const el of targets()) {
          const html = el as HTMLElement;
          html.style.opacity = "1";
          html.style.visibility = "visible";
          html.style.transform = "";
        }
        return;
      }
      if (cancelled) return;

      const gsap = gsapMod.default;
      const { ScrollTrigger } = stMod;
      gsap.registerPlugin(ScrollTrigger);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const els = targets();
      if (els.length === 0) return;

      const revealNow = () => {
        gsap.set(els, { autoAlpha: 1, y: 0, clearProps: "visibility" });
      };

      const ctx = gsap.context(() => {
        if (reduce) {
          revealNow();
          return;
        }

        const isMobile = window.innerWidth < 768;
        const fromY = isMobile ? Math.min(y, 28) : y;
        const fromAlpha = 0.4;

        // If already in (or past) the trigger zone, show immediately — covers
        // scrollIntoView / late GSAP mount without a blank frame.
        const rect = root.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const alreadyInView = rect.top < vh * 0.95 && rect.bottom > 0;

        if (alreadyInView) {
          revealNow();
          return;
        }

        gsap.fromTo(
          els,
          { y: fromY, autoAlpha: fromAlpha },
          {
            y: 0,
            autoAlpha: 1,
            duration: isMobile ? Math.min(duration, 0.7) : duration,
            ease: "power3.out",
            stagger,
            scrollTrigger: {
              trigger: root,
              start,
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }, root);

      ScrollTrigger.refresh();

      cleanup = () => ctx.revert();
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [childSelector, duration, stagger, start, y]);

  return ref;
}
