"use client";

import Image from "next/image";
import { useState } from "react";
import { Play, Sparkles } from "lucide-react";
import { PosterCrossfade } from "./PosterCrossfade";

export function RoyalTemplePhonePreview() {
  const [interactive, setInteractive] = useState(false);

  return (
    <div className="relative mx-auto flex flex-col items-center lg:pr-4">
      {/* Soft maroon + gold ambient glow */}
      <div
        className="pointer-events-none absolute -inset-10 rounded-full opacity-75 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 60% 40%, rgba(201,154,59,0.28) 0%, rgba(122,31,43,0.18) 50%, transparent 76%)",
        }}
        aria-hidden
      />

      <div className="relative flex items-center justify-center">
        {/* Second tilted phone frame behind */}
        <div
          className="pointer-events-none absolute -left-16 top-8 z-0 hidden h-[490px] w-[240px] -rotate-6 overflow-hidden rounded-[36px] border-[7px] border-[#292524] bg-[#292524] p-1 shadow-[var(--p-shadow-lg)] sm:block lg:-left-24 lg:h-[510px] lg:w-[250px]"
          aria-hidden
        >
          <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#FFF6E5]">
            <Image
              src="/marketing/rt-poster-2.webp"
              alt=""
              width={390}
              height={844}
              loading="lazy"
              unoptimized
              className="h-full w-full object-cover opacity-95"
            />
          </div>
        </div>

        {/* Primary large phone mockup (~560px tall on desktop) */}
        <div className="relative z-10 h-[500px] w-[250px] rounded-[42px] border-[8px] border-[#1C1917] bg-[#1C1917] p-1.5 shadow-[var(--p-shadow-lg)] sm:h-[540px] sm:w-[270px] lg:h-[560px] lg:w-[278px]">
          <div
            className="pointer-events-none absolute left-1/2 top-3 z-30 h-5 w-24 -translate-x-1/2 rounded-full bg-[#1C1917]"
            aria-hidden
          />

          <div className="relative h-full w-full overflow-hidden rounded-[32px] bg-[#FFF6E5]">
            {interactive ? (
              <iframe
                src="/demo/royal-temple?preview=1"
                title="Royal Temple live interactive invite preview"
                className="h-full w-full border-0"
              />
            ) : (
              <div className="relative h-full w-full overflow-hidden">
                <PosterCrossfade sizes="(max-width:640px) 250px, 278px" priority />

                <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center px-3">
                  <button
                    type="button"
                    onClick={() => setInteractive(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917]/90 px-3.5 py-2 text-xs font-medium text-white shadow-md backdrop-blur-sm transition hover:bg-[#7A1F2B]"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden />
                    Try interactive invite
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Caption pill */}
      <div className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--p-ink)] shadow-[var(--p-shadow-xs)]">
        <Sparkles className="h-3.5 w-3.5 text-[var(--p-gold)]" aria-hidden />
        <span>{interactive ? "Live interactive preview" : "Royal Temple · Scroll-animated"}</span>
        {interactive && (
          <button
            type="button"
            onClick={() => setInteractive(false)}
            className="ml-1 text-[var(--p-accent)] underline"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
