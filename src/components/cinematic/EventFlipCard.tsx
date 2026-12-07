"use client";

import { useState, type CSSProperties } from "react";
import { AddToCalendar } from "@/components/wedding/AddToCalendar";
import type { WeddingEvent } from "@/lib/schema";
import type { ThemeTokens } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";

const SCALLOP_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 280' preserveAspectRatio='none'>
    <path d='M20 40 Q40 10 60 40 Q80 10 100 40 Q120 10 140 40 Q160 10 180 40 L180 270 L20 270 Z' fill='black'/>
  </svg>`,
)}")`;

export function EventFlipCard({
  event,
  theme,
  coupleTitle,
  slug,
  mapFallback,
  style,
}: {
  event: WeddingEvent;
  theme: ThemeTokens;
  coupleTitle: string;
  slug?: string;
  mapFallback?: string;
  style?: CSSProperties;
}) {
  const [flipped, setFlipped] = useState(false);
  const directions = event.mapLink || mapFallback || "";

  return (
    <button
      type="button"
      onClick={() => setFlipped((v) => !v)}
      className="relative h-[280px] w-full max-w-[220px] cursor-pointer border-0 bg-transparent p-0 text-left"
      style={{
        perspective: 1200,
        ...style,
      }}
      aria-pressed={flipped}
      aria-label={`${event.name} details`}
    >
      <div
        className="relative h-full w-full"
        style={{
          transformStyle: "preserve-3d",
          transition: "transform 0.7s cubic-bezier(.22,1,.36,1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-4 py-6 text-center"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: theme.parchment ?? theme.accentSoft,
            border: `1px solid ${theme.gold}88`,
            WebkitMaskImage: SCALLOP_MASK,
            maskImage: SCALLOP_MASK,
            WebkitMaskSize: "100% 100%",
            maskSize: "100% 100%",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
          }}
        >
          <p className="rt-eyebrow">{formatWeddingDate(event.date)}</p>
          <h3
            className="mt-3"
            style={{
              fontFamily: "var(--font-cormorant), serif",
              fontWeight: 500,
              fontSize: "1.65rem",
              color: theme.brown,
              lineHeight: 1.1,
            }}
          >
            {event.name}
          </h3>
          {event.time && (
            <p className="rt-body mt-3 text-sm opacity-80">{event.time}</p>
          )}
          <p className="rt-script mt-4 text-lg" style={{ color: theme.gold }}>
            Tap for details
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center overflow-auto px-3 py-5 text-center"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: theme.ivory,
            border: `1px solid ${theme.gold}88`,
            WebkitMaskImage: SCALLOP_MASK,
            maskImage: SCALLOP_MASK,
            WebkitMaskSize: "100% 100%",
            maskSize: "100% 100%",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
          }}
        >
          <p className="rt-eyebrow mb-2">{event.name}</p>
          {event.time && <p className="rt-body text-sm">{event.time}</p>}
          {event.venue && (
            <p className="rt-body mt-1 text-sm opacity-85">{event.venue}</p>
          )}
          {event.dressCode && (
            <div className="mt-3">
              <p className="rt-eyebrow mb-2">Dress code</p>
              <p className="rt-body text-xs">{event.dressCode}</p>
              <div className="mt-2 flex justify-center gap-1.5">
                {[theme.gold, theme.terracotta, theme.brown].map((c) => (
                  <span
                    key={c}
                    className="inline-block h-4 w-4 rounded-full border"
                    style={{ background: c, borderColor: `${theme.gold}66` }}
                  />
                ))}
              </div>
            </div>
          )}
          {directions && (
            <a
              href={directions}
              target="_blank"
              rel="noreferrer"
              className="rt-eyebrow mt-3 inline-block underline-offset-2 hover:underline"
              style={{ color: theme.cta }}
              onClick={(e) => e.stopPropagation()}
            >
              Directions
            </a>
          )}
          <div onClick={(e) => e.stopPropagation()}>
            <AddToCalendar
              event={event}
              coupleTitle={coupleTitle}
              slug={slug}
              theme={theme}
            />
          </div>
        </div>
      </div>
    </button>
  );
}
