"use client";

import { useEffect, useMemo, useRef } from "react";

type Sprite = {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  kind: "diya" | "petal";
};

/** Rising marigold/diya ambient layer — transform only, paused offscreen/hidden. */
export function AmbientRise({
  enabled = true,
  mobileCap = 10,
  desktopCap = 18,
}: {
  enabled?: boolean;
  mobileCap?: number;
  desktopCap?: number;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sprites = useMemo<Sprite[]>(() => {
    const count = 12;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${6 + ((i * 17) % 88)}%`,
      size: i % 3 === 0 ? 18 : 12,
      duration: 16 + (i % 5) * 2,
      delay: (i * 1.7) % 12,
      kind: i % 4 === 0 ? "diya" : "petal",
    }));
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;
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
      const isMobile = window.innerWidth < 768;
      void mobileCap;
      if (reduce || isMobile) {
        root.style.display = "none";
        return;
      }

      const cap = desktopCap;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-ambient]")).slice(
        0,
        cap,
      );
      nodes.forEach((el, i) => {
        el.style.display = "block";
        const drift = i % 2 === 0 ? 24 : -24;
        gsap.fromTo(
          el,
          { y: "110vh", x: 0, autoAlpha: 0.42 },
          {
            y: "-20vh",
            x: drift,
            duration: sprites[i]?.duration ?? 20,
            delay: sprites[i]?.delay ?? 0,
            ease: "none",
            repeat: -1,
            modifiers: {
              x: (v) => `${Math.sin(parseFloat(v) / 24) * 24}px`,
            },
          },
        );
      });
      Array.from(root.querySelectorAll<HTMLElement>("[data-ambient]"))
        .slice(cap)
        .forEach((el) => {
          el.style.display = "none";
        });

      const st = ScrollTrigger.create({
        trigger: document.documentElement,
        start: 0,
        end: "max",
        onUpdate: () => {
          /* keep alive */
        },
      });

      const onVis = () => {
        if (document.hidden) gsap.globalTimeline.pause();
        else gsap.globalTimeline.resume();
      };
      document.addEventListener("visibilitychange", onVis);

      cleanup = () => {
        document.removeEventListener("visibilitychange", onVis);
        st.kill();
        gsap.killTweensOf(nodes);
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [desktopCap, enabled, mobileCap, sprites]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      aria-hidden
    >
      {sprites.map((s) => (
        <span
          key={s.id}
          data-ambient
          style={{
            position: "absolute",
            left: s.left,
            bottom: 0,
            width: s.size,
            height: s.kind === "diya" ? s.size * 1.15 : s.size * 0.8,
            opacity: 0.42,
            filter: s.kind === "diya" ? "blur(1.2px)" : "blur(1.8px)",
            borderRadius: s.kind === "diya" ? "50% 50% 45% 45%" : "70% 30% 70% 30%",
            background:
              s.kind === "diya"
                ? "radial-gradient(circle at 50% 35%, rgba(255,242,214,0.9), rgba(242,196,90,0.65) 55%, rgba(184,128,26,0) 90%)"
                : "radial-gradient(circle at 40% 40%, rgba(242,154,31,0.75), rgba(217,120,138,0.45) 70%, rgba(217,120,138,0) 100%)",
            willChange: "transform",
            display: "none",
          }}
        />
      ))}
    </div>
  );
}
