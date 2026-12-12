import { afterEach, describe, expect, it, vi } from "vitest";
import { assertEnv } from "@/lib/env";

const ORIGINAL = { ...process.env };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL)) delete process.env[key];
  }
  Object.assign(process.env, ORIGINAL);
});

describe("assertEnv", () => {
  it("is a no-op outside production runtime", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("AUTH_SECRET", "change-me");
    expect(() => assertEnv()).not.toThrow();
  });

  it("throws when AUTH_SECRET is weak in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", "");
    vi.stubEnv("AUTH_SECRET", "change-me-please-long");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    expect(() => assertEnv()).toThrow(/AUTH_SECRET/);
  });

  it("throws when the data backend is still local in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", "");
    vi.stubEnv("AUTH_SECRET", "a-long-enough-production-secret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect(() => assertEnv()).toThrow(/Supabase/);
  });

  it("warns about missing optional env names without logging values", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", "");
    vi.stubEnv("AUTH_SECRET", "a-long-enough-production-secret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key-value");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-key-value");
    vi.stubEnv("RAZORPAY_KEY_ID", "");
    vi.stubEnv("RAZORPAY_KEY_SECRET", "");
    vi.stubEnv("RAZORPAY_WEBHOOK_SECRET", "");
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => assertEnv()).not.toThrow();
    expect(warn).toHaveBeenCalledTimes(1);
    const message = String(warn.mock.calls[0]?.[0] ?? "");
    expect(message).toContain("RAZORPAY_KEY_ID");
    expect(message).toContain("RAZORPAY_KEY_SECRET");
    expect(message).toContain("RAZORPAY_WEBHOOK_SECRET");
    expect(message).toContain("RESEND_API_KEY");
    expect(message).toContain("EMAIL_FROM");
    expect(message).toContain("NEXT_PUBLIC_APP_URL");
    expect(message).not.toContain("anon-key-value");
    expect(message).not.toContain("service-key-value");
    expect(message).not.toContain("a-long-enough-production-secret");
  });
});
