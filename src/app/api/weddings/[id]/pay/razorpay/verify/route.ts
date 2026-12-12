import { NextRequest } from "next/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { finalizeWeddingPayment } from "@/lib/checkout";
import { paymentStubAllowed } from "@/lib/env";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { verifyCheckoutSignature } from "@/lib/payments";
import { getWeddingById } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.object({
  razorpay_order_id: z.string().optional(),
  razorpay_payment_id: z.string().optional(),
  razorpay_signature: z.string().optional(),
  test: z.boolean().optional(),
});

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") return forbidden();
    const body = bodySchema.parse(await req.json());

    if (body.test) {
      if (!paymentStubAllowed()) return forbidden("Test checkout is disabled");
      const result = await finalizeWeddingPayment(id, {
        method: "test",
        paymentId: `pay_test_${nanoid(12)}`,
        orderId: body.razorpay_order_id || `order_test_${nanoid(8)}`,
        amountPaise: wedding.amountPaise || undefined,
      });
      return jsonOk({ ok: true, fresh: result?.fresh ?? false, wedding: result?.wedding ?? null });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET || "";
    if (
      !verifyCheckoutSignature({
        keySecret: secret,
        orderId: body.razorpay_order_id || "",
        paymentId: body.razorpay_payment_id || "",
        signature: body.razorpay_signature || "",
      })
    ) {
      return jsonError("Payment signature did not match", 400);
    }
    if (wedding.razorpayOrderId && body.razorpay_order_id && wedding.razorpayOrderId !== body.razorpay_order_id) {
      return jsonError("This payment is for a different order", 400);
    }
    const result = await finalizeWeddingPayment(id, {
      method: "razorpay",
      paymentId: body.razorpay_payment_id,
      orderId: body.razorpay_order_id,
      amountPaise: wedding.amountPaise || undefined,
    });
    return jsonOk({ ok: true, fresh: result?.fresh ?? false, wedding: result?.wedding ?? null });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof z.ZodError) return jsonError("Invalid payment payload", 400);
    return jsonError("Could not verify payment", 500);
  }
}
