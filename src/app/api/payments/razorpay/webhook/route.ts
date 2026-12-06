import { NextRequest } from "next/server";
import { finalizeWeddingPayment } from "@/lib/checkout";
import { jsonError, jsonOk } from "@/lib/http";
import {
  amountsMatch,
  isCaptureEvent,
  isRefundEvent,
  parseRazorpayWebhook,
  verifyWebhookSignature,
} from "@/lib/payments";
import { getWeddingById, listWeddings, refundWedding } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (!secret) {
      if (process.env.NODE_ENV === "production") {
        return jsonError("Webhook secret is not configured", 503);
      }
    } else if (!verifyWebhookSignature(raw, signature, secret)) {
      return jsonError("Invalid signature", 401);
    }

    const payload = JSON.parse(raw) as unknown;
    const parsed = parseRazorpayWebhook(payload);
    if (!parsed) return jsonOk({ ok: true, accepted: true, marked: false });

    let weddingId = parsed.weddingId;
    if (!weddingId && parsed.orderId) {
      const weddings = await listWeddings();
      weddingId = weddings.find((wedding) => wedding.razorpayOrderId === parsed.orderId)?.id || "";
    }
    if (!weddingId) {
      return jsonOk({ ok: true, accepted: true, marked: false, message: "No wedding matched." });
    }

    const wedding = await getWeddingById(weddingId);
    if (!wedding) return jsonOk({ ok: true, accepted: true, marked: false });

    if (isRefundEvent(parsed.event)) {
      await refundWedding(weddingId, parsed.event);
      return jsonOk({ ok: true, accepted: true, refunded: true, weddingId });
    }

    if (!isCaptureEvent(parsed.event)) {
      return jsonOk({ ok: true, accepted: true, ignored: parsed.event });
    }

    if (!amountsMatch(wedding.amountPaise, parsed.amountPaise)) {
      return jsonError("Amount does not match the order", 400);
    }

    const result = await finalizeWeddingPayment(weddingId, {
      method: "razorpay",
      paymentId: parsed.paymentId,
      orderId: parsed.orderId,
      amountPaise: wedding.amountPaise || parsed.amountPaise,
    });
    return jsonOk({
      ok: true,
      accepted: true,
      marked: Boolean(result?.fresh),
      duplicate: result ? !result.fresh : false,
      weddingId,
    });
  } catch {
    return jsonError("Webhook processing failed", 500);
  }
}
