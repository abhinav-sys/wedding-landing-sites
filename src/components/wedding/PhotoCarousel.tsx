"use client";

import { useEffect, useState } from "react";
import type { GalleryItem } from "@/lib/schema";
import type { ThemeTokens } from "@/lib/themes";

export function PhotoCarousel({
  items,
  theme,
}: {
  items: GalleryItem[];
  theme: ThemeTokens;
}) {
  const [active, setActive] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduce || items.length < 2) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % items.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [items.length, reduce]);

  if (!items.length) return null;

  return (
    <div className="mx-auto mt-8 max-w-3xl px-4" style={{ perspective: "1200px" }}>
      <div className="relative mx-auto h-64 w-full sm:h-80">
        {items.map((item, index) => {
          const offset = index - active;
          const wrapped =
            offset > items.length / 2
              ? offset - items.length
              : offset < -items.length / 2
                ? offset + items.length
                : offset;
          const abs = Math.abs(wrapped);
          if (abs > 2) return null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              className="absolute left-1/2 top-1/2 overflow-hidden border"
              style={{
                width: abs === 0 ? "min(68%, 280px)" : "min(46%, 190px)",
                height: abs === 0 ? "88%" : "70%",
                borderColor: theme.gold,
                transform: `translate(-50%, -50%) translateX(${wrapped * 58}%) rotateY(${wrapped * -28}deg) scale(${abs === 0 ? 1 : 0.86})`,
                zIndex: 10 - abs,
                opacity: abs === 2 ? 0.45 : 1,
                transition: reduce ? "none" : "transform 600ms ease",
                boxShadow: abs === 0 ? `0 18px 40px ${theme.brown}33` : undefined,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.caption || "Wedding photograph"}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          );
        })}
      </div>
      <p className="text-center text-xs tracking-[0.2em]" style={{ color: theme.gold }}>
        {items[active]?.caption || "Gallery"}
      </p>
    </div>
  );
}
