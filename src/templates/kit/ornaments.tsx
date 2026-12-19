/** Flower strings that frame every 3D invitation in front of the scene. */
function Strand({ beads, delay }: { beads: number; delay: number }) {
  return (
    <span
      className="flex origin-top flex-col items-center motion-safe:animate-[sway_5s_ease-in-out_infinite]"
      style={{ animationDelay: `${delay}s` }}
    >
      {Array.from({ length: beads }, (_, i) => (
        <span
          key={i}
          className="-mt-0.5 block h-3 w-3 rounded-full shadow-sm"
          style={{
            background: `radial-gradient(circle at 35% 30%, ${i % 2 ? "#ffe08a, #f2a91d" : "#ffb347, #d96a0b"})`,
          }}
        />
      ))}
      <span className="-mt-0.5 block h-3.5 w-2.5 rounded-b-full bg-[#2f6b3a]" />
    </span>
  );
}

export function FlowerFrame({ accent }: { accent: string }) {
  // Short enough to hang above the sound and language buttons.
  const side = [3, 2, 2, 1, 1];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
      <style>{`@keyframes sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}`}</style>
      <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: accent }} />
      {[0, 1].map((edge) => (
        <div key={edge} className={`absolute top-0 flex items-start gap-1 ${edge ? "right-0 flex-row-reverse" : "left-0"}`}>
          {side.map((beads, i) => (
            <Strand key={i} beads={beads} delay={-i * 0.7 - edge} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function Divider({ color }: { color: string }) {
  return (
    <div aria-hidden className="mx-auto mt-2 flex w-40 items-center gap-2" style={{ color }}>
      <span className="h-px flex-1 bg-current opacity-60" />
      <span className="text-[10px]">❖</span>
      <span className="h-px flex-1 bg-current opacity-60" />
    </div>
  );
}
