import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { consumeMagicLink } from "@/lib/store";
import { appUrl } from "@/lib/http";
import { attributeFromCookies } from "@/lib/referral-cookie";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(appUrl("/login?error=missing_token"));
  }

  const user = await consumeMagicLink(token);
  if (!user) {
    return NextResponse.redirect(appUrl("/login?error=invalid_token"));
  }

  await setSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name || "",
    role: user.role,
  });
  await attributeFromCookies(user.id);

  return NextResponse.redirect(appUrl("/dashboard"));
}
