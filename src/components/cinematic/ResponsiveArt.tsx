"use client";

import type { CSSProperties } from "react";

/** Rewrite `…-1080w.avif` → `…-640w.avif` (or any width token). */
export function withWidth(src: string, width: number): string {
  return src.replace(/-(\d+)w\.(avif|webp|png|jpe?g)$/i, `-${width}w.$2`);
}

export function toWebp(src: string): string {
  return src.replace(/\.(avif|png|jpe?g)$/i, ".webp");
}

/**
 * Two-width AVIF + WebP picture. Prefer smaller mobile widths in `sizes`.
 * Falls back to a single img if the path has no `-Nw.` token.
 */
export function ResponsiveArt({
  src,
  alt,
  widths,
  sizes = "100vw",
  priority = false,
  lazy = true,
  fill = false,
  width,
  height,
  className,
  style,
  objectFit = "cover",
}: {
  src: string;
  alt: string;
  /** Ascending widths available on disk, e.g. [640, 1080]. */
  widths: [number, number];
  sizes?: string;
  priority?: boolean;
  lazy?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  style?: CSSProperties;
  objectFit?: "cover" | "contain";
}) {
  const [w1, w2] = widths;
  const hasToken = /-\d+w\.(avif|webp|png|jpe?g)$/i.test(src);
  const asAvif = (s: string) => s.replace(/\.(webp|png|jpe?g)$/i, ".avif");
  const avif1 = hasToken ? withWidth(asAvif(src), w1) : asAvif(src);
  const avif2 = hasToken ? withWidth(asAvif(src), w2) : asAvif(src);
  const webp1 = toWebp(avif1);
  const webp2 = toWebp(avif2);
  const fallback = hasToken ? withWidth(toWebp(asAvif(src)), w2) : toWebp(src);

  const imgStyle: CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit, ...style }
    : { width: "100%", height: "100%", objectFit, ...style };

  const loading = priority ? ("eager" as const) : lazy ? ("lazy" as const) : ("eager" as const);

  return (
    <picture className={fill ? "contents" : undefined}>
      {hasToken ? (
        <>
          <source type="image/avif" srcSet={`${avif1} ${w1}w, ${avif2} ${w2}w`} sizes={sizes} />
          <source type="image/webp" srcSet={`${webp1} ${w1}w, ${webp2} ${w2}w`} sizes={sizes} />
        </>
      ) : (
        <>
          <source type="image/avif" srcSet={avif2} />
          <source type="image/webp" srcSet={webp2} />
        </>
      )}
      <img
        src={fallback}
        alt={alt}
        className={className}
        style={imgStyle}
        loading={loading}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        width={width}
        height={height}
      />
    </picture>
  );
}
