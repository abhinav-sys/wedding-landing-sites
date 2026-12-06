import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";
import { markPaid, listWeddings } from "@/lib/store";
import { jsonError, jsonOk } from "@/lib/http";

function verifySignature(body: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (secret) {
      if (!signature || !verifySignature(raw, signature, secret)) {
        return jsonError("Invalid signature", 401);
      }
    }

    const payload = JSON.parse(raw) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            notes?: { weddingId?: string };
          };
        };
        order?: {
          entity?: {
            id?: string;
            notes?: { weddingId?: string };
          };
        };
      };
    };

    const payment = payload.payload?.payment?.entity;
    const order = payload.payload?.order?.entity;
    let weddingId =
      payment?.notes?.weddingId || order?.notes?.weddingId || "";

    if (!weddingId && (payment?.order_id || order?.id)) {
      const orderId = payment?.order_id || order?.id || "";
      const weddings = await listWeddings();
      const match = weddings.find((w) => w.razorpayOrderId === orderId);
      weddingId = match?.id || "";
    }

    if (!weddingId) {
      // Accept test webhooks without a resolvable wedding.
      return jsonOk({
        ok: true,
        accepted: true,
        marked: false,
        testMode: !secret,
        message: "Webhook accepted; no wedding matched.",
      });
    }

    await markPaid(weddingId, {
      method: "razorpay",
      paymentId: payment?.id,
      orderId: payment?.order_id || order?.id,
    });

    return jsonOk({
      ok: true,
      accepted: true,
      marked: true,
      weddingId,
      testMode: !secret,
    });
  } catch {
    return jsonError("Webhook processing failed", 500);
  }
}
