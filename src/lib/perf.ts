export type PerfTier = "low" | "high";

import { useEffect, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

export function getPerfTierFromNavigator(): PerfTier {
  // Low tier is intentionally conservative to protect scroll/animation budgets.
  const nav = typeof navigator !== "undefined" ? navigator : undefined;
  const hw = nav?.hardwareConcurrency ?? 8;
  const deviceMemory = (nav as unknown as { deviceMemory?: number })?.deviceMemory;
  const saveData = (nav as unknown as { saveData?: boolean })?.saveData ?? false;

  if (prefersReducedMotion()) return "low";
  if (saveData) return "low";
  if (typeof hw === "number" && hw > 0 && hw <= 4) return "low";
  if (typeof deviceMemory === "number" && deviceMemory > 0 && deviceMemory <= 4) return "low";
  return "high";
}

export function usePerfTier(): PerfTier {
  const [tier, setTier] = useState<PerfTier>("high");

  useEffect(() => {
    setTier(getPerfTierFromNavigator());
  }, []);

  return tier;
}

/** Hydration-safe reduced-motion hook without pulling framer-motion into core chunks. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return reduced;
}

