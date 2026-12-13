"use client";

import { useEffect, useRef } from "react";
import {
  loadScrollTrigger,
  scheduleScrollTriggerRefresh,
} from "@/components/cinematic/sceneUtils";

/** GSAP reveal helper — opacity/transform only (never visibility:hidden). */
export function useReveal<T extends HTMLElement>(opts?: {
  y?: number;
  duration?: number;
  stagger?: number;
  childSelector?: string;
  /** ScrollTrigger start; default reveals earlier so mobile cards aren't blank. */
  start?: string;
}) {
  const ref = useRef<T | null>(null);
  const y = opts?.y ?? 40;
  const duration = opts?.duration ?? 0.9;
  const stagger = opts?.stagger ?? 0.12;
  const childSelector = opts?.childSelector;
  const start = opts?.start ?? "top 95%";

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};

    const targets = (): HTMLElement[] => {
      const list = childSelector
        ? Array.from(root.querySelectorAll(childSelector))
        : [root];
      return list as HTMLElement[];
    };

    const showFloor = (els: HTMLElement[], opacity = 0.45) => {
      for (const el of els) {
        el.style.visibility = "visible";
        if (!el.style.opacity || Number.parseFloat(el.style.opacity) < opacity) {
          el.style.opacity = String(opacity);
        }
      }
    };

    const showFull = (els: HTMLElement[]) => {
      for (const el of els) {
        el.style.opacity = "1";
        el.style.visibility = "visible";
        el.style.transform = "none";
      }
    };

    // Progressive enhancement: keep full contrast/readability immediately.
    showFloor(targets(), 1);

    // IO fallback — if JS/GSAP is slow, still reveal when the section enters view.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0.05) {
            showFull(targets());
          }
        }
      },
      { threshold: [0.05, 0.2], rootMargin: "10% 0px" },
    );
    io.observe(root);

    let onUnlock: (() => void) | null = null;

    const armGsap = async () => {
      if (cancelled) return;
      if (window.innerWidth < 768) {
        showFull(targets());
        return;
      }
      let loaded: Awaited<ReturnType<typeof loadScrollTrigger>>;
      try {
        loaded = await loadScrollTrigger();
      } catch {
        showFull(targets());
        return;
      }
      if (cancelled) return;

      const { gsap, ScrollTrigger } = loaded;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const els = targets();
      if (els.length === 0) return;

      const revealNow = () => {
        // opacity only — never autoAlpha (avoids visibility:hidden blank frames)
        gsap.set(els, { opacity: 1, y: 0, visibility: "visible" });
      };

      const ctx = gsap.context(() => {
        if (reduce) {
          revealNow();
          return;
        }

        const isMobile = window.innerWidth < 768;
        const fromY = isMobile ? Math.min(y, 20) : y;
        const fromAlpha = 1;

        const rect = root.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const alreadyInView = rect.top < vh * 0.98 && rect.bottom > vh * 0.05;

        if (alreadyInView) {
          revealNow();
          return;
        }

        gsap.fromTo(
          els,
          { y: fromY, opacity: fromAlpha, visibility: "visible" },
          {
            y: 0,
            opacity: 1,
            duration: isMobile ? Math.min(duration, 0.7) : duration,
            ease: "power3.out",
            stagger,
            scrollTrigger: {
              trigger: root,
              start,
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }, root);

      scheduleScrollTriggerRefresh(ScrollTrigger, 120);

      cleanup = () => {
        io.disconnect();
        ctx.revert();
        // After revert, keep content visible (never leave a blank section).
        showFull(targets());
      };
    };

    const hasEnvelope = Boolean(document.querySelector('[data-envelope-overlay="1"]'));
    if (hasEnvelope) {
      onUnlock = () => {
        window.removeEventListener("kalash:envelope-opening", onUnlock!);
        window.removeEventListener("kalash:envelope-done", onUnlock!);
        void armGsap();
      };
      window.addEventListener("kalash:envelope-opening", onUnlock, { once: true });
      window.addEventListener("kalash:envelope-done", onUnlock, { once: true });
    } else {
      void armGsap();
    }

    return () => {
      cancelled = true;
      if (onUnlock) {
        window.removeEventListener("kalash:envelope-opening", onUnlock);
        window.removeEventListener("kalash:envelope-done", onUnlock);
      }
      io.disconnect();
      cleanup();
    };
  }, [childSelector, duration, stagger, start, y]);

  return ref;
}
