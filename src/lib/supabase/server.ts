import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "@/lib/env";

export async function createSupabaseServer() {
  const { url, anon } = supabaseEnv();
  if (!url || !anon) return null;
  const jar = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      getAll() {
        return jar.getAll();
      },
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => {
            jar.set(name, value, options);
          });
        } catch {
          // Called from a Server Component; middleware/proxy refreshes the session.
        }
      },
    },
  });
}
