const ROYAL_TEMPLE_SCENES = [
  "/templates/royal-temple/scenes/s1-sky-m-1080w.avif",
  "/templates/royal-temple/scenes/s2-approach-m-1080w.avif",
  "/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.avif",
  "/templates/royal-temple/scenes/s5-courtyard-m-1080w.avif",
  "/templates/royal-temple/scenes/s6-lotus-pond-m-1080w.avif",
  "/templates/royal-temple/scenes/s0-night-m-1080w.avif",
] as const;

export function RoyalTemplePhonePreview() {
  return (
    <div className="relative mx-auto flex h-[32rem] max-w-lg items-center justify-center lg:h-[36rem]">
      <div className="mkt-phone-frame relative z-[2] translate-x-4">
        <div className="mkt-phone-screen">
          <div className="mkt-scene-carousel" aria-hidden>
            {ROYAL_TEMPLE_SCENES.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" loading="eager" decoding="async" />
            ))}
          </div>
        </div>
      </div>
      <div
        className="mkt-phone-frame absolute z-[1] scale-[0.86] -translate-x-16 translate-y-8 -rotate-6 opacity-90"
        aria-hidden
      >
        <div className="mkt-phone-screen bg-gradient-to-b from-[#4a0e1e] to-[#7a1f2b]" />
      </div>
      <div className="absolute bottom-6 left-1/2 z-[4] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[rgba(255,246,229,0.95)] px-4 py-2.5 text-[13px] font-semibold text-kt-maroon-deep shadow-kt-lift">
        <span
          className="h-2 w-2 rounded-full bg-[#2f9e44]"
          style={{ boxShadow: "0 0 0 4px rgba(47,158,68,0.18)" }}
        />
        Live preview · Royal Temple
      </div>
    </div>
  );
}