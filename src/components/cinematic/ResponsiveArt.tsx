"use client";

import { useState, type CSSProperties } from "react";
import {
  handleArtImageError,
  toWebp,
  withWidth,
  type ArtErrorPhase,
} from "./art-fallback";

export { toWebp, withWidth };

/**
 * Responsive AVIF + WebP picture with blur-up transition and two-stage error fallback.
 * On first load error, drops `<source>` elements and retries plain `.webp`.
 * On second error, marks failed and logs `[art-404]`.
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
  const [errorPhase, setErrorPhase] = useState<ArtErrorPhase>("initial");

  const [w1, w2] = widths;
  const hasToken = /-\d+w\.(avif|webp|png|jpe?g)$/i.test(src);
  const asAvif = (s: string) => s.replace(/\.(webp|png|jpe?g)$/i, ".avif");
  const avif1 = hasToken ? withWidth(asAvif(src), w1) : asAvif(src);
  const avif2 = hasToken ? withWidth(asAvif(src), w2) : asAvif(src);
  const webp1 = toWebp(avif1);
  const webp2 = toWebp(avif2);
  const fallback = hasToken ? withWidth(toWebp(asAvif(src)), w2) : toWebp(src);

  const singleWidth = !hasToken || w1 === w2;
  const failed = errorPhase === "failed";
  const dropSources = errorPhase !== "initial";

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
      {!dropSources &&
        (singleWidth ? (
          <>
            <source type="image/avif" srcSet={avif2} />
            <source type="image/webp" srcSet={webp2} />
          </>
        ) : (
          <>
            <source type="image/avif" srcSet={`${avif1} ${w1}w, ${avif2} ${w2}w`} sizes={sizes} />
            <source type="image/webp" srcSet={`${webp1} ${w1}w, ${webp2} ${w2}w`} sizes={sizes} />
          </>
        ))}
      <img
        key={dropSources ? "webp-retry" : "initial"}
        src={fallback}
        alt={alt}
        aria-hidden={alt === "" || undefined}
        className={className}
        style={imgStyle}
        loading={loading}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        width={width}
        height={height}
        onLoad={() => setLoaded(true)}
        onError={() => setErrorPhase((prev) => handleArtImageError(prev, fallback))}
      />
    </picture>
  );
}
