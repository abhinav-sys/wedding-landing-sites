"use client";

import type { ComponentType, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PerfTier } from "@/lib/perf";
import type { TemplateId, WeddingData } from "@/lib/schema";
import { getScenesForTemplate, type SceneConfig } from "@/lib/scenes";
import { usePerfTier } from "@/lib/perf";
import { THEMES, type ThemeTokens } from "@/lib/themes";
import { ApproachScene } from "./ApproachScene";
import { LazySceneGate } from "./LazySceneGate";
import { isPreviewMode, loadScrollTrigger, scheduleScrollTriggerRefresh } from "./sceneUtils";

type InvitationProps = {
  scene: SceneConfig;
  wedding: WeddingData;
  theme: ThemeTokens;
  tier: PerfTier;
};
type CelebrationsProps = InvitationProps & { slug?: string };
type SceneProps = {
  scene: SceneConfig;
  index: number;
  tier: PerfTier;
  wedding?: WeddingData;
};

type LateMods = {
  InvitationScene: ComponentType<InvitationProps>;
  CelebrationsScene: ComponentType<CelebrationsProps>;
  Scene: ComponentType<SceneProps>;
};

function whenUnlockedOrPaint(cb: () => void): () => void {
  let cancelled = false;
  let raf1 = 0;
  let raf2 = 0;
  const run = () => {
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (!cancelled) cb();
      });
    });
  };
  const locked = Boolean(document.querySelector('[data-envelope-overlay="1"]'));
  if (!locked) {
    run();
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }
  const onOpen = () => {
    window.removeEventListener("kalash:envelope-opening", onOpen);
    window.removeEventListener("kalash:envelope-done", onOpen);
    run();
  };
  window.addEventListener("kalash:envelope-opening", onOpen, { once: true });
  window.addEventListener("kalash:envelope-done", onOpen, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("kalash:envelope-opening", onOpen);
    window.removeEventListener("kalash:envelope-done", onOpen);
    window.cancelAnimationFrame(raf1);
    window.cancelAnimationFrame(raf2);
  };
}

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
  const [late, setLate] = useState<LateMods | null>(null);

  // Dynamic-import GSAP-heavy scenes only once envelope finishes (no chunk/decode contention during opening).
  useEffect(() => {
    if (disabled || scenes.length === 0) return;
    const loadLate = () => {
      void Promise.all([
        import("./InvitationScene"),
        import("./CelebrationsScene"),
        import("./Scene"),
      ]).then(([inv, cel, sc]) => {
        setLate({
          InvitationScene: inv.InvitationScene,
          CelebrationsScene: cel.CelebrationsScene,
          Scene: sc.Scene,
        });
        void loadScrollTrigger().then(({ ScrollTrigger }) => {
          scheduleScrollTriggerRefresh(ScrollTrigger, 180);
        });
      });
    };
    const overlay = document.querySelector('[data-envelope-overlay="1"]');
    if (!overlay) {
      return whenUnlockedOrPaint(loadLate);
    }

    let done = false;
    const runOnce = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      window.removeEventListener("kalash:envelope-done", runOnce);
      loadLate();
    };

    // Primary signal: the open sequence dispatches this on completion. But a
    // preview-mode remount (e.g. after a hydration-mismatch recovery) can leave
    // this listener subscribed with no matching dispatch ever reaching it, so
    // we also watch the overlay node directly — whenever it leaves the DOM
    // (closed, skipped, or swapped straight to "done"), that alone unblocks us.
    window.addEventListener("kalash:envelope-done", runOnce, { once: true });
    const observer = new MutationObserver(() => {
      if (!document.body.contains(overlay)) runOnce();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      done = true;
      observer.disconnect();
      window.removeEventListener("kalash:envelope-done", runOnce);
    };
  }, [disabled, scenes.length]);

  useEffect(() => {
    if (disabled || scenes.length === 0 || isPreviewMode()) return;

    let cancelled = false;
    let cleanup = () => {};

    const cancelPaint = whenUnlockedOrPaint(() => {
      void (async () => {
        const { gsap, ScrollTrigger } = await loadScrollTrigger();

        if (cancelled) return;

        const isWebdriver =
          typeof navigator !== "undefined" &&
          Boolean((navigator as Navigator & { webdriver?: boolean }).webdriver);
        const reduceMotion =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isTouchDevice =
          typeof window !== "undefined" &&
          (window.matchMedia("(pointer: coarse)").matches ||
            (navigator.maxTouchPoints > 0 && window.innerWidth < 1024));

        if (!isWebdriver && !reduceMotion && !isTouchDevice) {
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
            if (document.hidden || document.body.dataset.inviteLocked === "1") {
              lenisRef.current.stop?.();
            } else {
              lenisRef.current.start?.();
            }
          };

          const onEnvelopeDone = () => {
            lenisRef.current?.start?.();
            ScrollTrigger.refresh();
          };

          if (document.body.dataset.inviteLocked === "1") {
            lenis.stop();
          } else {
            lenis.start();
            ScrollTrigger.refresh();
          }

          document.addEventListener("visibilitychange", onVis);
          window.addEventListener("kalash:envelope-done", onEnvelopeDone);

          cleanup = () => {
            document.removeEventListener("visibilitychange", onVis);
            window.removeEventListener("kalash:envelope-done", onEnvelopeDone);
            gsap.ticker.remove(onTick);
            lenis.destroy();
          };
        } else {
          const onScroll = () => ScrollTrigger.update();
          const onEnvelopeDone = () => scheduleScrollTriggerRefresh(ScrollTrigger, 80);
          window.addEventListener("scroll", onScroll, { passive: true });
          window.addEventListener("kalash:envelope-done", onEnvelopeDone);
          cleanup = () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("kalash:envelope-done", onEnvelopeDone);
          };
        }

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
    });

    return () => {
      cancelled = true;
      cancelPaint();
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
          const eager = index < 1 || Boolean(late);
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
          } else if (scene.id === "invitation" && wedding && late?.InvitationScene) {
            const Inv = late.InvitationScene;
            node = (
              <Inv scene={scene} wedding={wedding} theme={theme} tier={tier} />
            );
          } else if (scene.id === "celebrations" && wedding && late?.CelebrationsScene) {
            const Cel = late.CelebrationsScene;
            node = (
              <Cel
                scene={scene}
                wedding={wedding}
                theme={theme}
                tier={tier}
                slug={slug}
              />
            );
          } else if (
            late?.Scene &&
            scene.id !== "invitation" &&
            scene.id !== "celebrations" &&
            scene.id !== "approach"
          ) {
            const Sc = late.Scene;
            node = (
              <Sc scene={scene} index={index} tier={tier} wedding={wedding} />
            );
          } else if (!eager) {
            node = (
              <div
                style={{
                  height: "100svh",
                  background:
                    "url('/templates/royal-temple/ui/paper-grain-512w.webp') 0 0 / 256px repeat, linear-gradient(180deg, #F9DCC6 0%, #FFF6E5 50%, #FBE3DC 100%)",
                }}
                aria-hidden
              />
            );
          }
          return (
            <div key={scene.id} className="relative">
              <LazySceneGate eager={eager}>{node}</LazySceneGate>
              {index < scenes.length - 1 && (
                <div
                  aria-hidden
                  className="pointer-events-none relative z-[25] -my-[32px] h-[64px] w-full overflow-hidden"
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        "url('/templates/royal-temple/layers/s1-mist-front-1080w.webp')",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      opacity: 0.72,
                      maskImage:
                        "linear-gradient(180deg, transparent 0%, black 40%, black 60%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(180deg, transparent 0%, black 40%, black 60%, transparent 100%)",
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {children}
    </div>
  );
}
