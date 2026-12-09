"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { Engine, ISourceOptions } from "@tsparticles/engine";
import { usePrefersReducedMotion } from "@/lib/perf";
import type { ThemeTokens } from "@/lib/themes";

export function CelebrateParticles({
  theme,
  disabled,
  maxCount = 22,
}: {
  theme: ThemeTokens;
  disabled?: boolean;
  /** Cap particle count (Approach uses 14 on high tier). */
  maxCount?: number;
}) {
  const reduce = usePrefersReducedMotion();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const init = useCallback(async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  const options = useMemo<ISourceOptions>(
    () => ({
      fullScreen: false,
      fpsLimit: 60,
      detectRetina: true,
      pauseOnBlur: true,
      pauseOnOutsideViewport: true,
      particles: {
        number: { value: maxCount, density: { enable: true, width: 900, height: 700 } },
        color: {
          value: [theme.gold, theme.terracotta, theme.pink, "#F4C430"],
        },
        shape: {
          type: ["circle", "triangle"],
        },
        opacity: {
          value: { min: 0.25, max: 0.7 },
          animation: { enable: true, speed: 0.4, sync: false },
        },
        size: {
          value: { min: 1.5, max: 4.5 },
        },
        move: {
          enable: true,
          direction: "bottom",
          speed: { min: 0.4, max: 1.4 },
          straight: false,
          outModes: { default: "out" },
        },
        rotate: {
          value: { min: 0, max: 360 },
          animation: { enable: true, speed: 6, sync: false },
        },
        twinkle: {
          particles: { enable: true, frequency: 0.08, opacity: 0.9 },
        },
      },
      interactivity: { detectsOn: "canvas", events: { resize: { enable: true } } },
    }),
    [maxCount, theme.gold, theme.terracotta, theme.pink],
  );

  if (disabled || reduce || hidden) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
      <ParticlesProvider init={init}>
        <Particles
          id={`kalash-particles-${theme.id}-${maxCount}`}
          className="h-full w-full"
          options={options}
        />
      </ParticlesProvider>
    </div>
  );
}
