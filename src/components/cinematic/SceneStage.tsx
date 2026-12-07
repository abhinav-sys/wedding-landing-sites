"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import type { TemplateId } from "@/lib/schema";
import { getScenesForTemplate } from "@/lib/scenes";
import { usePerfTier } from "@/lib/perf";
import { Scene } from "./Scene";

export function SceneStage({
  templateId,
  disabled,
  children,
}: {
  templateId: TemplateId;
  disabled?: boolean;
  children: ReactNode;
}) {
  const tier = usePerfTier();
  const scenes = useMemo(
    () => getScenesForTemplate(templateId) ?? [],
    [templateId],
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<
    | {
        stop?: () => void;
        start?: () => void;
        raf: (time: number) => void;
        destroy: () => void;
      }
    | null
  >(null);

  useEffect(() => {
    if (disabled || scenes.length === 0) return;

    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] =
        await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);

      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis as unknown as NonNullable<
        typeof lenisRef.current
      >;

      lenis.on("scroll", () => ScrollTrigger.update());

      const onTick = (time: number) => {
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      const onVis = () => {
        if (!lenisRef.current) return;
        if (document.hidden) lenisRef.current.stop?.();
        else lenisRef.current.start?.();
      };

      document.addEventListener("visibilitychange", onVis);

      cleanup = () => {
        document.removeEventListener("visibilitychange", onVis);
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };

      // Ensure initial ScrollTrigger measurements are correct.
      ScrollTrigger.refresh();
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [disabled, scenes.length]);

  if (disabled || scenes.length === 0) {
    return <>{children}</>;
  }

  return (
    <div ref={rootRef}>
      <div style={{ position: "relative" }}>
        {scenes.map((scene, index) => (
          <Scene key={scene.id} scene={scene} index={index} tier={tier} />
        ))}
      </div>
      {children}
    </div>
  );
}

