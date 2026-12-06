import { NextRequest } from "next/server";
import { nanoid } from "nanoid";
import { requireSession } from "@/lib/auth";
import { getWeddingById, updateWedding } from "@/lib/store";
import { PRICE_INR, PREMIUM_PRICE_INR } from "@/lib/utils";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") {
      return forbidden();
    }

    const amount =
      wedding.plan === "premium" ? PREMIUM_PRICE_INR : PRICE_INR;
    const amountPaise = amount * 100;
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      const orderId = `order_test_${nanoid(12)}`;
      const paymentId = `pay_test_${nanoid(12)}`;
      const { markPaid } = await import("@/lib/store");
      await markPaid(id, {
        method: "razorpay",
        orderId,
        paymentId,
      });
      return jsonOk({
        ok: true,
        testMode: true,
        autoPaid: true,
        order: {
          id: orderId,
          amount: amountPaise,
          currency: "INR",
          receipt: `kalash_${id}`,
        },
        keyId: keyId || "rzp_test_kalash",
        weddingId: id,
        message: "Razorpay keys missing — test mode auto-marked paid.",
      });
    }

    try {
      const Razorpay = (await import("razorpay")).default;
      const client = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const order = await client.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: `kalash_${id}`.slice(0, 40),
        notes: { weddingId: id, plan: wedding.plan },
      });
      await updateWedding(id, { razorpayOrderId: String(order.id) });
      return jsonOk({
        ok: true,
        testMode: false,
        order,
        keyId,
        weddingId: id,
      });
    } catch {
      const orderId = `order_fallback_${nanoid(12)}`;
      await updateWedding(id, { razorpayOrderId: orderId });
      return jsonOk({
        ok: true,
        testMode: true,
        order: {
          id: orderId,
          amount: amountPaise,
          currency: "INR",
          receipt: `kalash_${id}`,
        },
        keyId,
        weddingId: id,
        message: "Razorpay order create failed — test stub returned.",
      });
    }
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    return jsonError("Could not create payment order", 500);
  }
}
