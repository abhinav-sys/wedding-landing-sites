"use client";

import { useEffect, useRef } from "react";

/** GSAP reveal helper — transform/opacity only; respects reduced motion. */
export function useReveal<T extends HTMLElement>(opts?: {
  y?: number;
  duration?: number;
  stagger?: number;
  childSelector?: string;
}) {
  const ref = useRef<T | null>(null);
  const y = opts?.y ?? 40;
  const duration = opts?.duration ?? 0.9;
  const stagger = opts?.stagger ?? 0.12;
  const childSelector = opts?.childSelector;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const targets = childSelector
        ? Array.from(root.querySelectorAll(childSelector))
        : [root];
      if (targets.length === 0) return;

      const ctx = gsap.context(() => {
        if (reduce) {
          gsap.set(targets, { autoAlpha: 1, y: 0 });
          return;
        }
        const isMobile = window.innerWidth < 768;
        gsap.fromTo(
          targets,
          { y: isMobile ? Math.min(y, 28) : y, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: isMobile ? Math.min(duration, 0.7) : duration,
            ease: "power3.out",
            stagger,
            scrollTrigger: {
              trigger: root,
              start: "top 86%",
              once: true,
            },
          },
        );
      }, root);

      cleanup = () => ctx.revert();
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [childSelector, duration, stagger, y]);

  return ref;
}
