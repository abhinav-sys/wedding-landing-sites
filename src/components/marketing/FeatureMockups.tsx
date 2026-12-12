import Image from "next/image";
import { Check, MapPin, Volume2 } from "lucide-react";
import { getSiteHost } from "@/lib/utils";

export type FeatureKind =
  | "whatsapp"
  | "rsvp"
  | "bilingual"
  | "music"
  | "maps"
  | "wall";

export function FeatureMockup({ kind }: { kind: FeatureKind }) {
  if (kind === "whatsapp") {
    return (
      <div className="mt-4 rounded-[12px] border border-[var(--p-border)] bg-[#EFEAE2] p-3">
        <div className="rounded-[10px] bg-white p-2.5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[6px] bg-[#FFF6E5]">
              <Image
                src="/marketing/rt-poster-1.webp"
                alt=""
                width={80}
                height={80}
                unoptimized
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-[#1C1917]">
                Dear Sharma Family — You&apos;re Invited
              </p>
              <p className="truncate text-[10px] text-[#57534E]">
                {getSiteHost()}/demo/royal-temple?to=Sharma
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "rsvp") {
    return (
      <div className="mt-4 rounded-[12px] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3">
        <div className="flex flex-wrap gap-1.5">
          {["Haldi", "Sangeet", "Pheras"].map((ev) => (
            <span
              key={ev}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--p-accent)] px-2.5 py-1 text-[11px] font-medium text-white"
            >
              <Check className="h-3 w-3" aria-hidden />
              {ev}
            </span>
          ))}
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--p-muted)]">
          <span>Confirmed guests</span>
          <span className="font-semibold text-[var(--p-ink)]">4 attending · Veg</span>
        </div>
      </div>
    );
  }

  if (kind === "bilingual") {
    return (
      <div className="mt-4 rounded-[12px] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#7A1F2B]">॥ श्री गणेशाय नमः ॥</span>
          <span className="inline-flex overflow-hidden rounded-full border border-[var(--p-border-strong)] bg-white text-[10px] font-semibold">
            <span className="bg-[#7A1F2B] px-2 py-0.5 text-white">EN</span>
            <span className="px-2 py-0.5 text-[#1C1917]">हिन्दी</span>
          </span>
        </div>
        <p className="mt-2 text-[11px] text-[var(--p-muted)]">
          Bilingual event titles, family names &amp; blessings.
        </p>
      </div>
    );
  }

  if (kind === "music") {
    return (
      <div className="mt-4 flex items-center justify-between gap-3 rounded-[12px] border border-[var(--p-border)] bg-[#2B1418] px-3.5 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C99A3B] text-[#1C1917]">
            <Volume2 className="h-3.5 w-3.5" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-medium">Shehnai Dawn</p>
            <p className="text-[10px] text-white/70">Tap to mute anytime</p>
          </div>
        </div>
        <div className="flex items-end gap-1" aria-hidden>
          <span className="h-3 w-1 rounded-full bg-[#F2C45A]" />
          <span className="h-4 w-1 rounded-full bg-[#F2C45A]" />
          <span className="h-2.5 w-1 rounded-full bg-[#F2C45A]" />
        </div>
      </div>
    );
  }

  if (kind === "maps") {
    return (
      <div className="mt-4 flex items-center justify-between gap-3 rounded-[12px] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[var(--p-accent)] shadow-xs">
            <MapPin className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--p-ink)]">Amer Heritage Haveli</p>
            <p className="text-[10px] text-[var(--p-muted)]">Jaipur · Airport 35 min</p>
          </div>
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[var(--p-accent)] shadow-xs">
          Directions
        </span>
      </div>
    );
  }

  return (
    <div className="mt-4 flex items-center gap-3 rounded-[12px] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3">
      <div className="flex -space-x-2">
        <div className="h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-[#FFF6E5]">
          <Image
            src="/templates/royal-temple/layers/s2-couple-520w.webp"
            alt=""
            width={64}
            height={64}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#7A1F2B] text-[10px] font-semibold text-white">
          +24
        </div>
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-[var(--p-ink)]">
          &ldquo;See you at the pheras!&rdquo;
        </p>
        <p className="text-[10px] text-[var(--p-muted)]">Blessings &amp; guest photos</p>
      </div>
    </div>
  );
}
