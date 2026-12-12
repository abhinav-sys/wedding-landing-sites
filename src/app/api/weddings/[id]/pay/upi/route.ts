import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { REFERRAL_COOKIE } from "@/lib/referral";
import { assignWeddingReferral, getWeddingById, submitUtr } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.object({
  utr: z.string().min(6).max(40),
  referralCode: z.string().optional(),
});

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") return forbidden();

    const body = bodySchema.parse(await req.json());
    const jar = await cookies();
    await assignWeddingReferral({
      weddingId: id,
      payerUserId: wedding.userId,
      explicitCode: body.referralCode,
      cookieCode: jar.get(REFERRAL_COOKIE)?.value,
    });
    const updated = await submitUtr(id, body.utr.trim());
    return jsonOk({ ok: true, wedding: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid UTR", 400);
    if (err instanceof Error && err.message.includes("UTR")) return jsonError(err.message, 400);
    return jsonError("Could not submit UPI payment", 500);
  }
}
