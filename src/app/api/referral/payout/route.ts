import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";
import { canUseReferrals } from "@/lib/referral-access";
import { requestPayout } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!(await canUseReferrals(session.id))) {
      return forbidden("referrals_locked");
    }
    const body = z.object({ upiId: z.string().min(3).max(80) }).parse(await req.json());
    const payout = await requestPayout(session.id, body.upiId);
    return jsonOk({ ok: true, payout });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof z.ZodError) return jsonError("Enter your UPI ID", 400);
    if (err instanceof Error) return jsonError(err.message, 400);
    return jsonError("Could not request payout", 500);
  }
}
