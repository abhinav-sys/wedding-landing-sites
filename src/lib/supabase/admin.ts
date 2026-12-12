import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/env";

let client: SupabaseClient | null = null;

/** Service-role client. Bypasses RLS. Server only — never import from a client component. */
export function getServiceClient() {
  const { url, service } = supabaseEnv();
  if (!url || !service) return null;
  if (!client) {
    client = createClient(url, service, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
