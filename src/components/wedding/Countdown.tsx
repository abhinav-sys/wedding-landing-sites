"use client";

import { useEffect, useState } from "react";
import type { ThemeTokens } from "@/lib/themes";

function getParts(target: string) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export function Countdown({ date, theme }: { date: string; theme: ThemeTokens }) {
  // Start empty so SSR and first client paint match (Date.now() would drift).
  const [parts, setParts] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(
    null,
  );
  useEffect(() => {
    setParts(getParts(date));
    const id = setInterval(() => setParts(getParts(date)), 1000);
    return () => clearInterval(id);
  }, [date]);

  const shown = parts ?? { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const cells = [
    ["DAYS", shown.days],
    ["HOURS", shown.hours],
    ["MINUTES", shown.minutes],
    ["SECONDS", shown.seconds],
  ] as const;

  return (
    <div className="mx-auto grid max-w-2xl grid-cols-4 gap-3 sm:gap-5" aria-live="polite">
      {cells.map(([label, value]) => (
        <div
          key={label}
          className="border px-2 py-4 text-center sm:py-6"
          style={{ borderColor: `${theme.gold}66`, background: `${theme.ivory}cc` }}
        >
          <div
            className="text-2xl font-semibold sm:text-4xl"
            style={{ fontFamily: theme.fontDisplay, color: theme.brown }}
          >
            {parts ? String(value).padStart(2, "0") : "––"}
          </div>
          <div
            className="mt-2 text-[10px] tracking-[0.2em] sm:text-xs"
            style={{ color: theme.terracotta }}
          >
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
