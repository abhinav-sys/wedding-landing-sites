"use client";

import { AddToCalendar } from "@/components/wedding/AddToCalendar";
import { Reveal } from "@/components/effects/Reveal";
import type { WeddingEvent } from "@/lib/schema";
import type { ThemeTokens } from "@/lib/themes";

export function Timeline({
  events,
  theme,
  coupleTitle,
  slug,
}: {
  events: WeddingEvent[];
  theme: ThemeTokens;
  coupleTitle: string;
  slug?: string;
}) {
  return (
    <div className="relative">
      <div
        className="absolute left-0 right-0 top-10 hidden h-px md:block"
        style={{ background: `linear-gradient(90deg, transparent, ${theme.gold}, transparent)` }}
      />
      <div className="flex gap-4 overflow-x-auto pb-4 pt-2 md:grid md:grid-cols-3 lg:grid-cols-5 md:overflow-visible">
        {events.map((event, i) => (
          <Reveal key={event.id} delay={i * 0.05} className="min-w-[200px] flex-shrink-0 md:min-w-0">
            <div className="relative pt-6 text-center">
              <span
                className="absolute left-1/2 top-0 hidden h-3 w-3 -translate-x-1/2 rotate-45 md:block"
                style={{ background: theme.gold }}
              />
              <div
                className="mx-auto border px-3 py-5"
                style={{
                  borderColor: theme.frame,
                  background: `${theme.ivory}f2`,
                  borderRadius: "40% 40% 12px 12px / 28% 28% 12px 12px",
                }}
              >
                <h3
                  className="text-lg kalash-foil"
                  style={{ fontFamily: theme.fontDisplay, color: theme.brown }}
                >
                  {event.name}
                </h3>
                <p className="mt-2 text-sm opacity-80">{event.date}</p>
                {event.time && <p className="text-sm opacity-70">{event.time}</p>}
                {event.venue && (
                  <p className="mt-2 text-xs uppercase tracking-wide opacity-60">{event.venue}</p>
                )}
                {event.dressCode && (
                  <p className="mt-2 text-xs" style={{ color: theme.terracotta }}>
                    {event.dressCode}
                  </p>
                )}
                <AddToCalendar
                  event={event}
                  coupleTitle={coupleTitle}
                  slug={slug}
                  theme={theme}
                />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
