import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { nanoid } from "nanoid";
import { requireSession } from "@/lib/auth";
import { paymentStubAllowed, razorpayConfigured } from "@/lib/env";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { REFERRAL_COOKIE } from "@/lib/referral";
import { assignWeddingReferral, getWeddingById, updateWedding } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") return forbidden();
    if (wedding.paymentStatus === "paid" && !wedding.refunded) {
      return jsonOk({ ok: true, alreadyPaid: true, weddingId: id });
    }

    const body = (await req.json().catch(() => ({}))) as { referralCode?: string };
    const jar = await cookies();
    const assigned = await assignWeddingReferral({
      weddingId: id,
      payerUserId: wedding.userId,
      explicitCode: body.referralCode,
      cookieCode: jar.get(REFERRAL_COOKIE)?.value,
    });
    const amountPaise = assigned?.amountPaise || 99900;

    if (!razorpayConfigured()) {
      if (!paymentStubAllowed()) {
        return jsonError("Razorpay is not configured yet. Use UPI and ask Abhinav to approve it.", 503);
      }
      return jsonOk({
        ok: true,
        testMode: true,
        keyId: "rzp_test_stub",
        order: {
          id: `order_test_${nanoid(10)}`,
          amount: amountPaise,
          currency: "INR",
          receipt: `kalash_${id}`.slice(0, 40),
        },
        amountPaise,
        referralCode: assigned?.code || "",
        discountPaise: assigned?.discountPaise || 0,
      });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "";
    const Razorpay = (await import("razorpay")).default;
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID as string,
      key_secret: process.env.RAZORPAY_KEY_SECRET as string,
    });
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `kalash_${id}`.slice(0, 40),
      notes: {
        weddingId: id,
        referralCode: assigned?.code || "",
      },
    });
    await updateWedding(id, {
      razorpayOrderId: String(order.id),
      amountPaise,
      discountPaise: assigned?.discountPaise || 0,
      referralCode: assigned?.code || "",
    });
    return jsonOk({
      ok: true,
      testMode: keyId.startsWith("rzp_test"),
      keyId,
      order,
      amountPaise,
      referralCode: assigned?.code || "",
      discountPaise: assigned?.discountPaise || 0,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    console.error(err);
    return jsonError("Could not create payment order", 500);
  }
}
