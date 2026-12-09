import { type NextRequest, NextResponse } from "next/server";
import { dataBackend } from "@/lib/env";
import { requestOrigin } from "@/lib/http";
import { createRouteCookieBridge } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const origin = requestOrigin(request);
  if (dataBackend() !== "supabase") {
    return NextResponse.redirect(`${origin}/login?error=google_unconfigured`);
  }

  const bridge = createRouteCookieBridge(request);
  const supabase = bridge.createSupabase();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=google_unconfigured`);
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/api/auth/supabase/callback` },
  });
  if (error || !data.url) {
    return NextResponse.redirect(`${origin}/login?error=google_failed`);
  }

  bridge.setResponse(NextResponse.redirect(data.url));
  return bridge.getResponse();
}
