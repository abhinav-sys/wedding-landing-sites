"use client";

import { useEffect, useRef } from "react";

/** Mist seam between cinematic scenes and colour-block chapters. */
export function Seam({ scallop }: { scallop?: boolean }) {
  const mist1 = useRef<HTMLDivElement | null>(null);
  const mist2 = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const ctx = gsap.context(() => {
        if (mist1.current) {
          gsap.to(mist1.current, {
            yPercent: -18,
            ease: "none",
            scrollTrigger: { trigger: mist1.current.parentElement, scrub: 0.6 },
          });
        }
        if (mist2.current) {
          gsap.to(mist2.current, {
            yPercent: -30,
            ease: "none",
            scrollTrigger: { trigger: mist2.current.parentElement, scrub: 0.6 },
          });
        }
      });
      cleanup = () => ctx.revert();
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div className={`rt-seam${scallop ? " kt-scallop-top rt-scallop-blush" : ""}`} aria-hidden>
      <div ref={mist1} className="rt-seam__mist" style={{ transform: "translateY(8%)" }} />
      <div
        ref={mist2}
        className="rt-seam__mist"
        style={{
          opacity: 0.65,
          background:
            "radial-gradient(ellipse at 30% 50%, rgba(249,220,198,.7), transparent 65%)",
        }}
      />
      {/* CSS marigold strip fallback */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "18%",
          height: 28,
          background:
            "radial-gradient(circle at 50% 40%, #F29A1F 7px, transparent 8px) 0 0 / 28px 28px repeat-x",
          opacity: 0.85,
        }}
      />
    </div>
  );
}
