/** Reset browser scroll restoration so template invites always begin cleanly from the top. */
export function resetScrollToTop() {
  if (typeof window === "undefined") return;
  try {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  } catch {
    /* ignore */
  }
}

/**
 * Subscribe to BFCache restores (browser Back/Forward navigation) and reset to top
 * so revisited templates re-lock their opening experience cleanly.
 */
export function subscribeFreshPageRestore(onRestore: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onPageShow = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    resetScrollToTop();
    onRestore();
  };
  window.addEventListener("pageshow", onPageShow);
  return () => window.removeEventListener("pageshow", onPageShow);
}

/**
 * Allow automated browser runners (Playwright smoke/a11y tests) to fast-skip gates
 * via pre-seeded sessionStorage without bypassing the opening for real visitors.
 */
export function shouldHonorAutomatedGateSkip(storageKey: string): boolean {
  if (typeof window === "undefined") return false;
  const isAutomated = Boolean((navigator as Navigator & { webdriver?: boolean }).webdriver);
  if (!isAutomated) return false;
  try {
    return window.sessionStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}
