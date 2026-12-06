import { NextResponse } from "next/server";
import { dataBackend } from "@/lib/env";
import { appUrl } from "@/lib/http";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET() {
  if (dataBackend() !== "supabase") {
    return NextResponse.redirect(appUrl("/login?error=google_unconfigured"));
  }
  const supabase = await createSupabaseServer();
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
  return NextResponse.redirect(data.url);
}
