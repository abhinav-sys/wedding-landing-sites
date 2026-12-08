"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import type { TemplateId, WeddingData } from "@/lib/schema";
import { getScenesForTemplate } from "@/lib/scenes";
import { usePerfTier } from "@/lib/perf";
import { THEMES } from "@/lib/themes";
import { ApproachScene } from "./ApproachScene";
import { CelebrationsScene } from "./CelebrationsScene";
import { InvitationScene } from "./InvitationScene";
import { LazySceneGate } from "./LazySceneGate";
import { Scene } from "./Scene";

export function SceneStage({
  templateId,
  disabled,
  wedding,
  slug,
  children,
}: {
  templateId: TemplateId;
  disabled?: boolean;
  wedding?: WeddingData;
  slug?: string;
  children: ReactNode;
}) {
  const tier = usePerfTier();
  const theme = THEMES[templateId];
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
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      // Skip Lenis under Playwright so window.scrollTo is deterministic for visual tests.
      const isWebdriver =
        typeof navigator !== "undefined" &&
        Boolean((navigator as Navigator & { webdriver?: boolean }).webdriver);

      if (!isWebdriver) {
        const { default: Lenis } = await import("lenis");
        if (cancelled) return;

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
      } else {
        const onScroll = () => ScrollTrigger.update();
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanup = () => window.removeEventListener("scroll", onScroll);
      }

      // Child scene triggers mount asynchronously — sort/refresh after a frame.
      const refreshId = window.setTimeout(() => {
        if (cancelled) return;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }, 0);
      requestAnimationFrame(() => {
        if (cancelled) return;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });

      const prevCleanup = cleanup;
      cleanup = () => {
        window.clearTimeout(refreshId);
        prevCleanup();
      };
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
        {scenes.map((scene, index) => {
          // Only the approach scene is first-load; invitation+ later use rootMargin lazy gate.
          const eager = index < 1;
          let node: ReactNode = null;
          if (scene.id === "approach" && wedding) {
            node = (
              <ApproachScene
                scene={scene}
                theme={theme}
                tier={tier}
                wedding={wedding}
              />
            );
          } else if (scene.id === "invitation" && wedding) {
            node = (
              <InvitationScene
                scene={scene}
                wedding={wedding}
                theme={theme}
                tier={tier}
              />
            );
          } else if (scene.id === "celebrations" && wedding) {
            node = (
              <CelebrationsScene
                scene={scene}
                wedding={wedding}
                theme={theme}
                tier={tier}
                slug={slug}
              />
            );
          } else {
            node = (
              <Scene scene={scene} index={index} tier={tier} wedding={wedding} />
            );
          }
          return (
            <LazySceneGate key={scene.id} eager={eager}>
              {node}
            </LazySceneGate>
          );
        })}
      </div>
      {children}
    </div>
  );
}
