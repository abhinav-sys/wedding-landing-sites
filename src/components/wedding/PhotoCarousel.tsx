"use client";

import { useState } from "react";
import type { GalleryItem } from "@/lib/schema";
import type { ThemeTokens } from "@/lib/themes";
import { cn } from "@/lib/utils";

export function PhotoCarousel({
  items,
  theme,
}: {
  items: GalleryItem[];
  theme: ThemeTokens;
}) {
  const [active, setActive] = useState(0);
  if (!items.length) return null;
  const prev = (active - 1 + items.length) % items.length;
  const next = (active + 1) % items.length;

  return (
    <div className="relative mx-auto flex max-w-4xl items-center justify-center px-4 py-8">
      {[prev, active, next].map((idx, slot) => {
        const item = items[idx];
        const isCenter = slot === 1;
        return (
          <button
            key={`${item.id}-${slot}`}
            type="button"
            onClick={() => setActive(idx)}
            className={cn(
              "absolute overflow-hidden border transition-all duration-500",
              isCenter ? "z-20 h-56 w-56 sm:h-72 sm:w-72" : "z-10 h-40 w-40 opacity-70 sm:h-52 sm:w-52",
              slot === 0 && "-translate-x-[58%] -rotate-[-12deg] scale-90",
              slot === 2 && "translate-x-[58%] rotate-[12deg] scale-90",
            )}
            style={{
              borderColor: theme.gold,
              boxShadow: isCenter ? `0 20px 50px ${theme.brown}22` : undefined,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.url}
              alt={item.caption || "Gallery photo"}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </button>
        );
      })}
      <div className="h-64 sm:h-80" />
    </div>
  );
}
