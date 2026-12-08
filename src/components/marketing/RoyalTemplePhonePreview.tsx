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
              src="/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.webp"
              alt=""
              width={500}
              height={900}
              loading="lazy"
              className="h-full w-full object-cover opacity-95"
            />
            <div className="absolute inset-x-0 top-8 px-3 text-center">
              <span className="inline-block rounded-full bg-[#FFF6E5]/90 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#7A1F2B]">
                The Celebrations
              </span>
              <p className="mt-1 font-serif text-base font-semibold text-[#2B1418]">
                Mehendi &amp; Sangeet
              </p>
            </div>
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
