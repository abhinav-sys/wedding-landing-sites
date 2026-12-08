import { type NextRequest, NextResponse } from "next/server";
import { attachSessionCookie } from "@/lib/auth";
import { appUrl } from "@/lib/http";
import { attributeFromCookies } from "@/lib/referral-cookie";
import { upsertUser } from "@/lib/store";
import { createRouteCookieBridge } from "@/lib/supabase/server";

function sbCookieNames(req: NextRequest) {
  return req.cookies
    .getAll()
    .map((c) => c.name)
    .filter((name) => name.startsWith("sb-"));
}

function failGoogle(branch: string, extra?: Record<string, unknown>) {
  console.error("[supabase/callback]", branch, {
    sbCookieNames: extra?.sbCookieNames,
    name: extra?.name,
    message: extra?.message,
    status: extra?.status,
  });
  return NextResponse.redirect(appUrl("/login?error=google"));
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const cookieNames = sbCookieNames(req);
  const bridge = createRouteCookieBridge(req);
  const supabase = bridge.createSupabase();

  if (!supabase) {
    return failGoogle("no_supabase_client", { sbCookieNames: cookieNames });
  }
  if (!code) {
    return failGoogle("missing_code", { sbCookieNames: cookieNames });
  }

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    return failGoogle("exchange_failed", {
      sbCookieNames: cookieNames,
      name: exchangeError.name,
      message: exchangeError.message,
      status: exchangeError.status,
    });
  }

  const { data, error: userError } = await supabase.auth.getUser();
  if (userError) {
    return failGoogle("getUser_failed", {
      sbCookieNames: cookieNames,
      name: userError.name,
      message: userError.message,
      status: userError.status,
    });
  }

  const email = data.user?.email;
  if (!email) {
    return failGoogle("missing_email", { sbCookieNames: cookieNames });
  }

  const meta = data.user?.user_metadata as { full_name?: string; name?: string } | undefined;
  const user = await upsertUser(email, meta?.full_name || meta?.name || "");
  await attributeFromCookies(user.id);

  const redirect = NextResponse.redirect(appUrl("/dashboard"));
  await attachSessionCookie(redirect, {
    id: user.id,
    email: user.email,
    name: user.name || "",
    role: user.role,
  });
  // Also copy any Supabase session cookies written during exchange onto the redirect.
  bridge.setResponse(redirect);
  return bridge.getResponse();
}
