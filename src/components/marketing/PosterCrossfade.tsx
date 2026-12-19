"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const POSTERS = [
  {
    src: "/marketing/rt-poster-1.webp",
    alt: "Royal Temple hero arrival with Vihaan and Ananya",
  },
  {
    src: "/marketing/rt-poster-2.webp",
    alt: "Royal Temple jharokha invitation card with gold foil names",
  },
  {
    src: "/marketing/rt-poster-3.webp",
    alt: "Royal Temple Saat Phere sacred mandap scene",
  },
] as const;

export function PosterCrossfade({
  sizes = "280px",
  priority = false,
}: {
  sizes?: string;
  priority?: boolean;
}) {
  const [idx, setIdx] = useState(0);
  const [preloadOthers, setPreloadOthers] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const warmTimer = window.setTimeout(() => setPreloadOthers(true), 1200);
    const timer = window.setInterval(() => {
      setPreloadOthers(true);
      setIdx((i) => (i + 1) % POSTERS.length);
    }, 4200);
    return () => {
      window.clearTimeout(warmTimer);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FFF6E5]">
      {POSTERS.map((poster, i) => {
        if (i > 0 && !preloadOthers && idx !== i) return null;
        return (
          <Image
            key={poster.src}
            src={poster.src}
            alt={poster.alt}
            width={390}
            height={844}
            sizes={sizes}
            priority={priority && i === 0}
            loading={i === 0 ? "eager" : "lazy"}
            unoptimized
            className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-1000 ease-in-out"
            style={{ opacity: i === idx ? 1 : 0 }}
          />
        );
      })}
    </div>
  );
}
