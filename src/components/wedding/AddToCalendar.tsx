"use client";

import { calendarLinks } from "@/lib/calendar";
import type { WeddingEvent } from "@/lib/schema";
import type { ThemeTokens } from "@/lib/themes";

export function AddToCalendar({
  event,
  coupleTitle,
  slug,
  theme,
}: {
  event: WeddingEvent;
  coupleTitle: string;
  slug?: string;
  theme: ThemeTokens;
}) {
  const links = calendarLinks(event, { coupleTitle });
  if (!links) return null;

  const icsHref = slug ? `/api/calendar/${encodeURIComponent(slug)}?eventId=${encodeURIComponent(event.id)}` : null;

  const primaryClass =
    "inline-flex items-center justify-center border px-2.5 py-1 text-[11px] uppercase tracking-[0.14em]";

  return (
    <div className="mt-3 space-y-1.5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <a
          href={links.google}
          target="_blank"
          rel="noreferrer"
          className={primaryClass}
          style={{ borderColor: theme.gold, color: theme.brown, background: `${theme.ivory}` }}
        >
          Google
        </a>
        {icsHref && (
          <a
            href={icsHref}
            className={primaryClass}
            style={{
              borderColor: theme.frame,
              color: "#fff",
              background: theme.cta,
            }}
          >
            Apple / .ics
          </a>
        )}
      </div>
      <p className="text-[10px] opacity-60">
        <a href={links.outlook} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
          Outlook
        </a>
        <span className="mx-1.5">·</span>
        <a href={links.yahoo} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
          Yahoo
        </a>
      </p>
    </div>
  );
}

export function AddAllToCalendar({
  slug,
  theme,
}: {
  slug: string;
  theme: ThemeTokens;
}) {
  return (
    <a
      href={`/api/calendar/${encodeURIComponent(slug)}`}
      className="mt-4 inline-flex border px-3 py-1.5 text-[11px] uppercase tracking-[0.16em]"
      style={{ borderColor: theme.gold, color: theme.brown }}
    >
      Add all functions
    </a>
  );
}
