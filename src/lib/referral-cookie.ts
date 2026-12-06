import { cookies } from "next/headers";
import { REFERRAL_COOKIE, normalizeReferralCode } from "@/lib/referral";
import { attributeReferral } from "@/lib/store";

export async function readReferralCookie() {
  const jar = await cookies();
  return normalizeReferralCode(jar.get(REFERRAL_COOKIE)?.value);
}

export async function attributeFromCookies(userId: string) {
  const code = await readReferralCookie();
  if (!code) return { ok: false as const, reason: "missing" };
  return attributeReferral(userId, code);
}
