import { createHmac, timingSafeEqual } from "crypto";

export function verifyHmacSha256Hex(secret: string, payload: string, signature: string) {
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Razorpay Checkout handler signature: HMAC_SHA256(order_id + "|" + payment_id). */
export function verifyCheckoutSignature(input: {
  keySecret: string;
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  if (!input.orderId || !input.paymentId) return false;
  return verifyHmacSha256Hex(
    input.keySecret,
    `${input.orderId}|${input.paymentId}`,
    input.signature,
  );
}

/** Razorpay webhook: HMAC_SHA256 of the raw request body. */
export function verifyWebhookSignature(rawBody: string, signature: string, secret: string) {
  if (!rawBody || !secret) return false;
  return verifyHmacSha256Hex(secret, rawBody, signature);
}

export function isDuplicateCapture(existingPaymentIds: string[], paymentId: string) {
  if (!paymentId) return false;
  return existingPaymentIds.includes(paymentId);
}

export function amountsMatch(expectedPaise: number, reportedPaise: number | undefined) {
  if (!reportedPaise) return true;
  if (!expectedPaise) return true;
  return expectedPaise === reportedPaise;
}

export type WebhookPayment = {
  event: string;
  weddingId: string;
  orderId: string;
  paymentId: string;
  amountPaise?: number;
};

/** Pull the fields we care about from a Razorpay webhook body. */
export function parseRazorpayWebhook(payload: unknown): WebhookPayment | null {
  if (!payload || typeof payload !== "object") return null;
  const body = payload as {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          notes?: { weddingId?: string };
        };
      };
      order?: { entity?: { id?: string; notes?: { weddingId?: string } } };
      refund?: {
        entity?: { payment_id?: string; notes?: { weddingId?: string } };
      };
    };
  };
  const event = body.event || "";
  const payment = body.payload?.payment?.entity;
  const order = body.payload?.order?.entity;
  const refund = body.payload?.refund?.entity;
  const weddingId =
    payment?.notes?.weddingId ||
    order?.notes?.weddingId ||
    refund?.notes?.weddingId ||
    "";
  return {
    event,
    weddingId,
    orderId: payment?.order_id || order?.id || "",
    paymentId: payment?.id || refund?.payment_id || "",
    amountPaise: typeof payment?.amount === "number" ? payment.amount : undefined,
  };
}

export function isCaptureEvent(event: string) {
  return event === "payment.captured" || event === "order.paid";
}

export function isRefundEvent(event: string) {
  return (
    event === "refund.processed" ||
    event === "refund.created" ||
    event === "payment.refunded"
  );
}
