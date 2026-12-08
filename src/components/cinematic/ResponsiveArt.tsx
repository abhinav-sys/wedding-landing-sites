"use client";

import { useState, type CSSProperties } from "react";

/** Rewrite `…-1080w.avif` → `…-640w.avif` (or any width token). */
export function withWidth(src: string, width: number): string {
  return src.replace(/-(\d+)w\.(avif|webp|png|jpe?g)$/i, `-${width}w.$2`);
}

export function toWebp(src: string): string {
  return src.replace(/\.(avif|png|jpe?g)$/i, ".webp");
}

/**
 * Responsive AVIF + WebP picture with blur-up transition and graceful fallback.
 * Never invents missing `-Nw` srcset variants when w1 === w2 or no token exists.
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
  fallbackColor,
}: {
  src: string;
  alt: string;
  /** Ascending widths available on disk, e.g. [1080, 2560] or [540, 540]. */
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
  fallbackColor?: string;
}) {
  const [loaded, setLoaded] = useState(priority);
  const [failed, setFailed] = useState(false);

  const [w1, w2] = widths;
  const hasToken = /-\d+w\.(avif|webp|png|jpe?g)$/i.test(src);
  const asAvif = (s: string) => s.replace(/\.(webp|png|jpe?g)$/i, ".avif");
  const avif1 = hasToken ? withWidth(asAvif(src), w1) : asAvif(src);
  const avif2 = hasToken ? withWidth(asAvif(src), w2) : asAvif(src);
  const webp1 = toWebp(avif1);
  const webp2 = toWebp(avif2);
  const fallback = hasToken ? withWidth(toWebp(asAvif(src)), w2) : toWebp(src);

  const singleWidth = !hasToken || w1 === w2;

  const imgStyle: CSSProperties = {
    ...(fill
      ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit }
      : { width: "100%", height: "100%", objectFit }),
    backgroundColor: !loaded && fallbackColor ? fallbackColor : undefined,
    opacity: failed ? 0 : loaded || priority ? 1 : 0.92,
    transition: priority ? undefined : "opacity 0.3s ease-out",
    ...style,
  };

  const loading = priority ? ("eager" as const) : lazy ? ("lazy" as const) : ("eager" as const);

  return (
    <picture className={fill ? "contents" : undefined}>
      {singleWidth ? (
        <>
          <source type="image/avif" srcSet={avif2} />
          <source type="image/webp" srcSet={webp2} />
        </>
      ) : (
        <>
          <source type="image/avif" srcSet={`${avif1} ${w1}w, ${avif2} ${w2}w`} sizes={sizes} />
          <source type="image/webp" srcSet={`${webp1} ${w1}w, ${webp2} ${w2}w`} sizes={sizes} />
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
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </picture>
  );
}
