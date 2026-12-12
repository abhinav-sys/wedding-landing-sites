import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { supabaseEnv } from "@/lib/env";
import { isSecureRequest } from "@/lib/http";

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

type CookieToSet = { name: string; value: string; options?: CookieOptions };

/**
 * Mutable cookie jar for Route Handlers. Supabase PKCE + session cookies must be
 * written onto the final NextResponse (OpenNext often drops cookies().set alone).
 */
export function createRouteCookieBridge(request: NextRequest) {
  const pending: CookieToSet[] = [];
  let response: NextResponse = NextResponse.next({ request });

  const applyPending = () => {
    for (const { name, value, options } of pending) {
      response.cookies.set(name, value, options);
    }
  };

  return {
    getResponse() {
      return response;
    },
    setResponse(next: NextResponse) {
      response = next;
      applyPending();
    },
    createSupabase() {
      const { url, anon } = supabaseEnv();
      if (!url || !anon) return null;
      return createServerClient(url, anon, {
        cookieOptions: {
          path: "/",
          sameSite: "lax",
          secure: isSecureRequest(request),
        },
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(list) {
            for (const cookie of list) {
              pending.push(cookie);
              try {
                request.cookies.set(cookie.name, cookie.value);
              } catch {
                // Some runtimes make Request cookies immutable; response still gets them.
              }
            }
            applyPending();
          },
        },
      });
    },
  };
}
