/** Rewrite `…-1080w.avif` → `…-640w.avif` (or any width token). */
export function withWidth(src: string, width: number): string {
  return src.replace(/-(\d+)w\.(avif|webp|png|jpe?g)$/i, `-${width}w.$2`);
}

export function toWebp(src: string): string {
  return src.replace(/\.(avif|png|jpe?g)$/i, ".webp");
}

export type ArtErrorPhase = "initial" | "webp-retry" | "failed";

/** Two-stage fallback: first error drops `<source>` and retries plain `.webp`; second logs `[art-404]`. */
export function handleArtImageError(
  phase: ArtErrorPhase,
  src: string,
  logger: (tag: string, url: string) => void = console.error,
): ArtErrorPhase {
  if (phase === "initial") {
    return "webp-retry";
  }
  if (phase === "webp-retry") {
    logger("[art-404]", src);
  }
  return "failed";
}
