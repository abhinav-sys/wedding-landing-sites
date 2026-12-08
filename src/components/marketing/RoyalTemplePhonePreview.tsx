"use client";

import Image from "next/image";
import { useState } from "react";
import { Play, Sparkles } from "lucide-react";

const SCENES = [
  {
    src: "/templates/royal-temple/scenes/s1-sky-m-1080w.webp",
    label: "Dawn Temple Arrival",
  },
  {
    src: "/templates/royal-temple/scenes/s2-approach-m-1080w.webp",
    label: "The Royal Courtyard",
  },
  {
    src: "/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.webp",
    label: "Garden Pavilion",
  },
  {
    src: "/templates/royal-temple/scenes/s5-courtyard-m-1080w.webp",
    label: "Sacred Mandap",
  },
  {
    src: "/templates/royal-temple/scenes/s6-lotus-pond-m-1080w.webp",
    label: "Lotus Pond",
  },
] as const;

export function RoyalTemplePhonePreview() {
  const [interactive, setInteractive] = useState(false);

  return (
    <div className="relative mx-auto flex flex-col items-center">
      {/* Subtle warm radial glow behind phone */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(201,154,59,0.22) 0%, rgba(122,31,43,0.12) 55%, transparent 75%)",
        }}
        aria-hidden
      />

      {/* iPhone frame */}
      <div className="relative z-10 w-[280px] rounded-[42px] border-[8px] border-[#1C1917] bg-[#1C1917] p-1.5 shadow-[var(--p-shadow-lg)] sm:w-[304px]">
        {/* Dynamic island */}
        <div
          className="pointer-events-none absolute left-1/2 top-3 z-30 h-5 w-24 -translate-x-1/2 rounded-full bg-[#1C1917]"
          aria-hidden
        />

        <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[32px] bg-[#FFF6E5]">
          {interactive ? (
            <iframe
              src="/demo/royal-temple?preview=1"
              title="Royal Temple live interactive invite preview"
              className="h-full w-full border-0"
            />
          ) : (
            <div className="relative h-full w-full overflow-hidden">
              {/* Auto-scrolling vertical scene strip */}
              <div className="animate-[rt-phone-pan_22s_ease-in-out_infinite_alternate] flex flex-col">
                {SCENES.map((scene, idx) => (
                  <div key={scene.src} className="relative aspect-[9/14] w-full shrink-0">
                    <Image
                      src={scene.src}
                      alt={`Royal Temple scene: ${scene.label}`}
                      width={540}
                      height={840}
                      priority={idx === 0}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>

              {/* Invite overlay header */}
              <div className="pointer-events-none absolute inset-x-0 top-10 z-10 px-4 text-center">
                <span className="inline-block rounded-full bg-[#FFF6E5]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A1F2B] shadow-sm backdrop-blur-xs">
                  ॥ श्री गणेशाय नमः ॥
                </span>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#2B1418] drop-shadow-[0_1px_6px_rgba(255,246,229,0.95)]">
                  Vihaan &amp; Ananya
                </p>
                <p className="text-[11px] font-medium text-[#4A0E1E]">
                  14 February · Amer Heritage Haveli, Jaipur
                </p>
              </div>

              {/* Bottom interactive trigger */}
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

      <style jsx>{`
        @keyframes rt-phone-pan {
          0% {
            transform: translateY(0%);
          }
          100% {
            transform: translateY(-68%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-\\[rt-phone-pan_22s_ease-in-out_infinite_alternate\\] {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
