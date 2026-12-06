import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { appUrl } from "@/lib/http";
import { attributeFromCookies } from "@/lib/referral-cookie";
import { upsertUser } from "@/lib/store";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const supabase = await createSupabaseServer();
  if (!supabase || !code) {
    return NextResponse.redirect(appUrl("/login?error=invalid_token"));
  }
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(appUrl("/login?error=invalid_token"));
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  if (!email) return NextResponse.redirect(appUrl("/login?error=invalid_token"));
  const meta = data.user?.user_metadata as { full_name?: string; name?: string } | undefined;
  const user = await upsertUser(email, meta?.full_name || meta?.name || "");
  await attributeFromCookies(user.id);
  await setSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name || "",
    role: user.role,
  });
  return NextResponse.redirect(appUrl("/dashboard"));
}
