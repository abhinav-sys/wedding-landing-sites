import QRCode from "qrcode";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { upiId as getUpiId, upiPayeeName } from "@/lib/business";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { templatePriceInr } from "@/lib/pricing";
import { REFERRAL_COOKIE } from "@/lib/referral";
import { assignWeddingReferral, getWeddingById } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.object({ referralCode: z.string().optional() });

/** The exact amount this wedding owes (template price minus any referral discount). */
export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") return forbidden();

    const body = bodySchema.parse(await req.json());
    let paise = wedding.amountPaise;
    // A submitted or completed payment keeps the amount it was made for.
    const settled = wedding.paymentStatus === "paid" || wedding.paymentStatus === "upi_pending";
    if (!settled) {
      const jar = await cookies();
      const quote = await assignWeddingReferral({
        weddingId: id,
        payerUserId: wedding.userId,
        explicitCode: body.referralCode,
        cookieCode: jar.get(REFERRAL_COOKIE)?.value,
      });
      paise = quote?.amountPaise || 0;
    }
    const amountInr = paise ? paise / 100 : await templatePriceInr(wedding.templateId);
    const payUrl = `upi://pay?pa=${encodeURIComponent(getUpiId())}&pn=${encodeURIComponent(upiPayeeName())}&am=${amountInr}&cu=INR&tn=${encodeURIComponent(`Kalash ${wedding.slug}`)}`;
    return jsonOk({ ok: true, amountInr, payUrl, qrDataUrl: await QRCode.toDataURL(payUrl, { margin: 1, width: 280 }) });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof z.ZodError) return jsonError("Invalid request", 400);
    return jsonError("Could not price this wedding", 500);
  }
}
