import { dataBackend } from "@/lib/env";
import { getServiceClient } from "@/lib/supabase/admin";

type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

function memoryLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  if (current.count >= limit) {
    return { ok: false, remaining: 0, retryAfterMs: current.reset - now };
  }
  current.count += 1;
  return { ok: true, remaining: limit - current.count };
}

async function supabaseLimit(key: string, limit: number, windowMs: number) {
  const supabase = getServiceClient();
  if (!supabase) return memoryLimit(key, limit, windowMs);
  const now = new Date();
  const { data, error } = await supabase
    .from("rate_limits")
    .select("key,count,reset_at")
    .eq("key", key)
    .maybeSingle();
  if (error) return memoryLimit(key, limit, windowMs);

  const resetAt = data?.reset_at ? new Date(data.reset_at) : null;
  if (!data || !resetAt || resetAt.getTime() < now.getTime()) {
    const nextReset = new Date(now.getTime() + windowMs).toISOString();
    await supabase.from("rate_limits").upsert({
      key,
      count: 1,
      reset_at: nextReset,
    });
    return { ok: true, remaining: limit - 1 };
  }
  if (data.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterMs: resetAt.getTime() - now.getTime(),
    };
  }
  await supabase
    .from("rate_limits")
    .update({ count: data.count + 1 })
    .eq("key", key);
  return { ok: true, remaining: limit - (data.count + 1) };
}

export async function rateLimit(key: string, limit: number, windowMs: number) {
  if (dataBackend() === "supabase") return supabaseLimit(key, limit, windowMs);
  return memoryLimit(key, limit, windowMs);
}

export function clientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") || "unknown";
}
