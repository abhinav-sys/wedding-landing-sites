import { type NextRequest, NextResponse } from "next/server";
import { dataBackend } from "@/lib/env";
import { appUrl } from "@/lib/http";
import { createRouteCookieBridge } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (dataBackend() !== "supabase") {
    return NextResponse.redirect(appUrl("/login?error=google_unconfigured"));
  }

  const bridge = createRouteCookieBridge(request);
  const supabase = bridge.createSupabase();
  if (!supabase) {
    return NextResponse.redirect(appUrl("/login?error=google_unconfigured"));
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: appUrl("/api/auth/supabase/callback") },
  });
  if (error || !data.url) {
    return NextResponse.redirect(appUrl("/login?error=google"));
  }

  bridge.setResponse(NextResponse.redirect(data.url));
  return bridge.getResponse();
}
