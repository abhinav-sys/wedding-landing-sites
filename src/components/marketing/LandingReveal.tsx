"use client";

import { useEffect } from "react";

/**
 * Lightweight zero-dependency below-fold IntersectionObserver reveal for `/`
 * so the landing hero paints and hydrates with zero GSAP/ScrollTrigger TBT cost.
 */
export function LandingReveal() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!targets.length || typeof IntersectionObserver === "undefined") return;

    const vh = window.innerHeight || 900;
    const belowFold = targets.filter((el) => el.getBoundingClientRect().top > vh * 0.92);
    for (const el of belowFold) {
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
      el.style.transition = "opacity 0.5s ease-out, transform 0.5s ease-out";
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.style.opacity = "1";
            el.style.transform = "translateY(0)";
            obs.unobserve(el);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
    );

    for (const el of belowFold) obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return null;
}
