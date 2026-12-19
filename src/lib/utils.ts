import { tz } from "@date-fns/tz";
import { format } from "date-fns";
import { hi as hiLocale } from "date-fns/locale/hi";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { WEDDING_TZ } from "@/lib/calendar";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Deterministic IST date label — avoid Intl en-IN SSR/client mismatches. */
export function formatWeddingDate(iso: string, lang: "en" | "hi" = "en") {
  try {
    return format(new Date(iso), "EEEE, d MMMM yyyy", {
      in: tz(WEDDING_TZ),
      ...(lang === "hi" ? { locale: hiLocale } : {}),
    });
  } catch {
    return iso;
  }
}

export function whatsappLink(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "");
  const encoded = encodeURIComponent(text);
  if (digits.length < 10) {
    return `https://wa.me/?text=${encoded}`;
  }
  const normalized = digits.length === 10 ? `91${digits}` : digits.slice(0, 15);
  return `https://wa.me/${normalized}?text=${encoded}`;
}

/** Royal Temple's price and the fallback when a template has none. */
export const PRICE_INR = 1499;
/** Cheapest plan, for general marketing copy. */
export const STARTING_PRICE_INR = 299;
export const PREMIUM_PRICE_INR = 2499;

export function getSiteHost() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://kalash.kalash-weddings.workers.dev";
  return raw.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}

export function coupleDisplayName(data: { groomName?: string; brideName?: string }) {
  const g = data.groomName?.trim() || "Groom";
  const b = data.brideName?.trim() || "Bride";
  return `${g} & ${b}`;
}

export function formatEventsSummary(
  events: Array<{ date?: string }>,
  fallbackDate: string,
  lang: "en" | "hi" = "en",
): string {
  const count = events.length;
  const countLabel =
    lang === "hi"
      ? `${count} समारोह`
      : `${count} ${count === 1 ? "event" : "events"}`;

  const parsed = events
    .map((e) => e.date?.trim() || "")
    .filter(Boolean)
    .map((raw) => new Date(raw.includes("T") ? raw : `${raw}T12:00:00`))
    .filter((d) => !Number.isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());

  if (parsed.length === 0) {
    return count > 0
      ? `${formatWeddingDate(fallbackDate)} · ${countLabel}`
      : formatWeddingDate(fallbackDate);
  }

  const locale = lang === "hi" ? "hi-IN" : "en-IN";
  const first = parsed[0];
  const last = parsed[parsed.length - 1];
  const monthYear = (d: Date) =>
    d.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const dayMonth = (d: Date) =>
    d.toLocaleDateString(locale, { day: "numeric", month: "long" });
  const full = (d: Date) =>
    d.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

  let datePart: string;
  if (
    first.getFullYear() === last.getFullYear() &&
    first.getMonth() === last.getMonth() &&
    first.getDate() === last.getDate()
  ) {
    datePart = full(first);
  } else if (
    first.getFullYear() === last.getFullYear() &&
    first.getMonth() === last.getMonth()
  ) {
    datePart = `${first.getDate()}–${last.getDate()} ${monthYear(first)}`;
  } else if (first.getFullYear() === last.getFullYear()) {
    datePart = `${dayMonth(first)}–${full(last)}`;
  } else {
    datePart = `${full(first)}–${full(last)}`;
  }

  return `${datePart} · ${countLabel}`;
}
