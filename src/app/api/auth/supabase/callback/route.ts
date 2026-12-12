import { type NextRequest, NextResponse } from "next/server";
import { attachSessionCookie } from "@/lib/auth";
import { requestOrigin } from "@/lib/http";
import { attributeFromCookies } from "@/lib/referral-cookie";
import { upsertUser } from "@/lib/store";
import { createRouteCookieBridge } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const origin = requestOrigin(req);
  const failWith = (code: "google_failed" | "exchange_failed" | "no_email") =>
    NextResponse.redirect(`${origin}/login?error=${code}`);

  const providerError = req.nextUrl.searchParams.get("error");
  if (providerError) {
    return failWith("google_failed");
  }

  const code = req.nextUrl.searchParams.get("code");
  const bridge = createRouteCookieBridge(req);
  const supabase = bridge.createSupabase();

  if (!supabase || !code) {
    return failWith("google_failed");
  }

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    return failWith("exchange_failed");
  }

  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user?.email) {
    return failWith("no_email");
  }

  try {
    const meta = data.user.user_metadata as { full_name?: string; name?: string } | undefined;
    const user = await upsertUser(data.user.email, meta?.full_name || meta?.name || "");
    await attributeFromCookies(user.id);

    const redirect = NextResponse.redirect(`${origin}/dashboard`);
    await attachSessionCookie(
      redirect,
      {
        id: user.id,
        email: user.email,
        name: user.name || "",
        role: user.role,
      },
      req,
    );
    bridge.setResponse(redirect);
    return bridge.getResponse();
  } catch {
    return failWith("google_failed");
  }
}
