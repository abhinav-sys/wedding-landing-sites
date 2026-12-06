import { mergeSettings, type ReferralSettings } from "@/lib/referral";

export type DataBackend = "local" | "supabase";

export function supabaseEnv() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    anon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    service: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  };
}

export function dataBackend(): DataBackend {
  const { url, anon, service } = supabaseEnv();
  const any = Boolean(url || anon || service);
  if (!any) return "local";
  if (!url || !anon || !service) {
    throw new Error(
      "Supabase env is incomplete. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY together, or leave all three empty to use the local JSON store.",
    );
  }
  return "supabase";
}

export function isProductionRuntime() {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  );
}

/** Fail closed in a running production server when the session secret is still the sample value. */
export function assertEnv() {
  if (!isProductionRuntime()) return;
  const secret = process.env.AUTH_SECRET || "";
  if (secret.length < 16 || secret.includes("change-me")) {
    throw new Error(
      "AUTH_SECRET must be a long random string in production. See .env.example.",
    );
  }
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  if (!appUrl.startsWith("https://")) {
    console.warn(
      "NEXT_PUBLIC_APP_URL should be the https URL of the live site so magic links and Razorpay callbacks resolve.",
    );
  }
}

export function razorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function paymentStubAllowed() {
  if (razorpayConfigured()) return false;
  if (process.env.ALLOW_PAYMENT_STUB === "true") return true;
  return process.env.NODE_ENV !== "production";
}

export function sitePricePaise(settings?: Pick<ReferralSettings, "sitePricePaise">) {
  return mergeSettings(settings).sitePricePaise;
}
