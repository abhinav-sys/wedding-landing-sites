"use client";

import { useEffect, useRef } from "react";

const LAYER_SPEED: Record<string, number> = {
  bg: -14,
  mid: -8,
  fg: 7,
};

/**
 * Lenis smooth scroll + GSAP ScrollTrigger parallax layers.
 * Skipped for the editor preview and for prefers-reduced-motion.
 */
export function ScrollStage({
  disabled,
  children,
}: {
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node || disabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const onTick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      const ctx = gsap.context(() => {
        node.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          const layer = el.dataset.parallaxLayer || "";
          const speed =
            el.dataset.speed !== undefined
              ? Number(el.dataset.speed)
              : LAYER_SPEED[layer] ?? 8;
          gsap.to(el, {
            yPercent: speed,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        });
      }, node);

      cleanup = () => {
        ctx.revert();
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [disabled]);

  return <div ref={root}>{children}</div>;
}
