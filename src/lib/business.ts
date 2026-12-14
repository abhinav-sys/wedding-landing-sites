import { PRICE_INR } from "@/lib/utils";

/** Single source for Kalash legal / contact details on policy pages. */
export const brandName = "Kalash";

export const proprietorName = "Abhinav Soni";

export const legalEntity =
  "Abhinav Soni, sole proprietor operating as Kalash";

export const addressLine =
  "India (service address available on request)";

export const priceInr = PRICE_INR;

/** Phase 1 commission (₹) — first N paid referrals. */
export const referralPhase1Inr = 299;

/** Phase 2 commission (₹) after phase-1 sale limit. */
export const referralPhase2Inr = 499;

export const referralPhase1SaleLimit = 10;

export const supportPhoneDigits = "919634767581";
export const supportPhoneDisplay = "+91 96347 67581";

export function whatsAppDigits() {
  return process.env.NEXT_PUBLIC_WHATSAPP || supportPhoneDigits;
}

export function upiId() {
  return process.env.NEXT_PUBLIC_UPI_ID || "abhinav.csrl2020@okicici";
}

export function upiPayeeName() {
  return process.env.NEXT_PUBLIC_UPI_NAME || "Abhinav Soni";
}

export function supportEmail() {
  return (process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "").trim();
}
