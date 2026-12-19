import { notFound } from "next/navigation";
import { TempleSwingScene } from "@/components/three-prototype/TempleSwingCanvas";

export const dynamic = "force-dynamic";

export default function ThreePrototypePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#1c0810] text-[#f6e6c8]">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-xs uppercase tracking-[0.2em] opacity-70">Dev-only · not linked anywhere</p>
        <h1 className="mt-1 text-2xl font-semibold">Procedural 3D prototype — Temple Swing Garden</h1>
        <p className="mt-2 max-w-xl text-sm opacity-80">
          Everything below — temple arch, marigold garland, swing, floating petals — is generated
          by code with Three.js, not an image. Tap/click the scene to push the swing.
        </p>
      </div>
      <div className="mx-auto h-[70vh] max-w-3xl overflow-hidden rounded-2xl border border-[#f6e6c8]/15">
        <TempleSwingScene />
      </div>
    </main>
  );
}
