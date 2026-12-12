import { TZDate } from "@date-fns/tz";
import { addHours } from "date-fns";
import { GoogleCalendar, OutlookCalendar, YahooCalendar } from "datebook";
import { createEvent, createEvents, type DateArray, type EventAttributes } from "ics";
import type { WeddingEvent } from "@/lib/schema";

export const WEDDING_TZ = "Asia/Kolkata";
const DEFAULT_DURATION_HOURS = 2;

export type ParsedEventRange = {
  start: Date;
  end: Date;
  allDay: boolean;
};

export type CalendarMeta = {
  coupleTitle: string;
  description?: string;
};

function parseTimeParts(raw: string): { hours: number; minutes: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const ampm = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (ampm) {
    let hours = Number(ampm[1]);
    const minutes = Number(ampm[2] || 0);
    const period = ampm[3].toUpperCase();
    if (hours < 1 || hours > 12 || minutes > 59) return null;
    if (period === "AM") {
      if (hours === 12) hours = 0;
    } else if (hours !== 12) {
      hours += 12;
    }
    return { hours, minutes };
  }

  const twentyFour = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (twentyFour) {
    const hours = Number(twentyFour[1]);
    const minutes = Number(twentyFour[2]);
    if (hours > 23 || minutes > 59) return null;
    return { hours, minutes };
  }

  return null;
}

function parseDateParts(raw: string): { year: number; month: number; day: number } | null {
  const iso = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!iso) return null;
  const year = Number(iso[1]);
  const month = Number(iso[2]);
  const day = Number(iso[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

/** Build a Date representing wall-clock time in Asia/Kolkata. */
export function istDate(
  year: number,
  month: number,
  day: number,
  hours = 0,
  minutes = 0,
): Date {
  return new TZDate(year, month - 1, day, hours, minutes, 0, 0, WEDDING_TZ);
}

export function parseEventRange(event: Pick<WeddingEvent, "date" | "time">): ParsedEventRange | null {
  const dateParts = parseDateParts(event.date);
  if (!dateParts) return null;

  const timeParts = parseTimeParts(event.time || "");
  if (!timeParts) {
    const start = istDate(dateParts.year, dateParts.month, dateParts.day, 0, 0);
    const end = istDate(dateParts.year, dateParts.month, dateParts.day, 23, 59);
    return { start, end, allDay: true };
  }

  const start = istDate(
    dateParts.year,
    dateParts.month,
    dateParts.day,
    timeParts.hours,
    timeParts.minutes,
  );
  const end = addHours(start, DEFAULT_DURATION_HOURS);
  return { start, end, allDay: false };
}

function eventTitle(event: WeddingEvent, coupleTitle: string) {
  return `${event.name} — ${coupleTitle}`;
}

function eventDescription(event: WeddingEvent, meta: CalendarMeta) {
  const bits = [
    meta.description || `${meta.coupleTitle} wedding celebration`,
    event.description,
    event.dressCode ? `Dress code: ${event.dressCode}` : "",
    event.mapLink ? `Map: ${event.mapLink}` : "",
  ].filter(Boolean);
  return bits.join("\n");
}

function locationOf(event: WeddingEvent) {
  return [event.venue].filter(Boolean).join(", ");
}

export function calendarLinks(event: WeddingEvent, meta: CalendarMeta) {
  const range = parseEventRange(event);
  if (!range) return null;

  const options = {
    title: eventTitle(event, meta.coupleTitle),
    location: locationOf(event),
    description: eventDescription(event, meta),
    start: range.start,
    ...(range.allDay ? {} : { end: range.end }),
  };

  return {
    google: new GoogleCalendar(options).render(),
    outlook: new OutlookCalendar(options).render(),
    yahoo: new YahooCalendar(options).render(),
  };
}

function toUtcDateArray(date: Date): DateArray {
  return [
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
  ];
}

function toAllDayDateArray(date: Date): DateArray {
  // Use IST calendar day for all-day events
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: WEDDING_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return [year, month, day];
}

function toIcsAttributes(event: WeddingEvent, meta: CalendarMeta): EventAttributes | null {
  const range = parseEventRange(event);
  if (!range) return null;

  const shared = {
    title: eventTitle(event, meta.coupleTitle),
    description: eventDescription(event, meta),
    location: locationOf(event),
    productId: "kalash/wedding",
    calName: meta.coupleTitle,
    status: "CONFIRMED" as const,
    busyStatus: "BUSY" as const,
  };

  if (range.allDay) {
    return {
      ...shared,
      start: toAllDayDateArray(range.start),
      startInputType: "local",
      startOutputType: "local",
      duration: { days: 1 },
    };
  }

  return {
    ...shared,
    start: toUtcDateArray(range.start),
    startInputType: "utc",
    startOutputType: "utc",
    end: toUtcDateArray(range.end),
    endInputType: "utc",
    endOutputType: "utc",
  };
}

export function buildIcsEvent(event: WeddingEvent, meta: CalendarMeta): string | null {
  const attrs = toIcsAttributes(event, meta);
  if (!attrs) return null;
  const { error, value } = createEvent(attrs);
  if (error || !value) return null;
  return value;
}

export function buildIcsAll(events: WeddingEvent[], meta: CalendarMeta): string | null {
  const attrs = events
    .map((event) => toIcsAttributes(event, meta))
    .filter((a): a is EventAttributes => Boolean(a));
  if (attrs.length === 0) return null;
  const { error, value } = createEvents(attrs);
  if (error || !value) return null;
  return value;
}

export function icsFilename(eventName: string, slug: string, all = false) {
  if (all) return `${slug}-all.ics`;
  const safe = eventName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
  return `${safe || "event"}.ics`;
}
