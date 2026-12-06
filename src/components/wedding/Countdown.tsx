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
  const [parts, setParts] = useState(() => getParts(date));
  useEffect(() => {
    const id = setInterval(() => setParts(getParts(date)), 1000);
    return () => clearInterval(id);
  }, [date]);

  const cells = [
    ["DAYS", parts.days],
    ["HOURS", parts.hours],
    ["MINUTES", parts.minutes],
    ["SECONDS", parts.seconds],
  ] as const;

  return (
    <div className="mx-auto grid max-w-2xl grid-cols-4 gap-3 sm:gap-5">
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
            {String(value).padStart(2, "0")}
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
