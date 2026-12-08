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
      if (reduce) {
        root.style.display = "none";
        return;
      }

      const isMobile = window.innerWidth < 768;
      const cap = isMobile ? mobileCap : desktopCap;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-ambient]")).slice(
        0,
        cap,
      );
      nodes.forEach((el, i) => {
        el.style.display = "block";
        const drift = i % 2 === 0 ? 24 : -24;
        gsap.fromTo(
          el,
          { y: "110vh", x: 0, autoAlpha: 0.85 },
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
            height: s.size,
            borderRadius: s.kind === "diya" ? "40% 40% 45% 45%" : "60% 40% 60% 40%",
            background:
              s.kind === "diya"
                ? "radial-gradient(circle at 50% 30%, #F2C45A, #B8801A 70%)"
                : "radial-gradient(circle at 40% 40%, #F29A1F, #D9788A)",
            willChange: "transform",
            display: "none",
          }}
        />
      ))}
    </div>
  );
}
