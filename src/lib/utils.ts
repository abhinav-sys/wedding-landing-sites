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
  const normalized = digits.startsWith("91") ? digits : `91${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export const PRICE_INR = 999;
export const PREMIUM_PRICE_INR = 2499;
