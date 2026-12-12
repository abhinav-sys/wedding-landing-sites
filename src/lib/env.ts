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
  // Local QA/prod-serve can force the JSON store without clearing .env.local.
  if (process.env.KALASH_FORCE_LOCAL === "1" || process.env.KALASH_FORCE_LOCAL === "true") {
    return "local";
  }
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

const OPTIONAL_ENV_NAMES = [
  "RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
  "RAZORPAY_WEBHOOK_SECRET",
  "RESEND_API_KEY",
  "EMAIL_FROM",
] as const;

/** Fail closed in a running production server when the session secret is still the sample value. */
export function assertEnv() {
  if (!isProductionRuntime()) return;
  const secret = process.env.AUTH_SECRET || "";
  if (secret.length < 16 || secret.includes("change-me")) {
    throw new Error(
      "AUTH_SECRET must be a long random string in production. See .env.example.",
    );
  }
  const forceLocal =
    process.env.KALASH_FORCE_LOCAL === "1" || process.env.KALASH_FORCE_LOCAL === "true";
  if (dataBackend() === "local" && !forceLocal) {
    throw new Error(
      "Production requires Supabase. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  const missing: string[] = [];
  for (const name of OPTIONAL_ENV_NAMES) {
    if (!process.env[name]) missing.push(name);
  }
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  if (!appUrl.startsWith("https://")) {
    missing.push("NEXT_PUBLIC_APP_URL");
  }
  if (missing.length > 0) {
    console.warn(
      `Optional production env missing or incomplete (names only): ${missing.join(", ")}`,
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
