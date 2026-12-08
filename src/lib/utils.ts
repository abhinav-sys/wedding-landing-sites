import { tz } from "@date-fns/tz";
import { format } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { WEDDING_TZ } from "@/lib/calendar";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Deterministic IST date label — avoid Intl en-IN SSR/client mismatches. */
export function formatWeddingDate(iso: string) {
  try {
    return format(new Date(iso), "EEEE, d MMMM yyyy", { in: tz(WEDDING_TZ) });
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

export const PRICE_INR = 999;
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
