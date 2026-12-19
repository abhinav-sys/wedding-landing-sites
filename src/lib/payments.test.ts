import { describe, expect, it } from "vitest";
import { createHmac } from "crypto";
import {
  amountsMatch,
  isCaptureEvent,
  isDuplicateCapture,
  isRefundEvent,
  parseRazorpayWebhook,
  verifyCheckoutSignature,
  verifyWebhookSignature,
} from "@/lib/payments";
import {
  DEFAULT_REFERRAL_SETTINGS,
  checkoutAmountPaise,
  evaluateCommission,
  mergeSettings,
  phaseForNextSale,
  pickReferralCode,
  shouldApproveCommission,
} from "@/lib/referral";
import { PRICE_INR } from "@/lib/utils";

const settings = mergeSettings(null);

describe("razorpay signatures", () => {
  it("accepts a checkout signature and rejects a tampered one", () => {
    const secret = "rzp_test_secret";
    const orderId = "order_123";
    const paymentId = "pay_123";
    const signature = createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    expect(
      verifyCheckoutSignature({ keySecret: secret, orderId, paymentId, signature }),
    ).toBe(true);
    expect(
      verifyCheckoutSignature({
        keySecret: secret,
        orderId,
        paymentId,
        signature: `${signature.slice(0, -1)}a`,
      }),
    ).toBe(false);
  });

  it("verifies the raw webhook body", () => {
    const secret = "whsec_test";
    const body = JSON.stringify({ event: "payment.captured" });
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyWebhookSignature(`${body} `, signature, secret)).toBe(false);
    expect(verifyWebhookSignature(body, signature, "")).toBe(false);
  });

  it("parses capture and refund events", () => {
    const parsed = parseRazorpayWebhook({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_1",
            order_id: "order_1",
            amount: 29900,
            notes: { weddingId: "wedding_1" },
          },
        },
      },
    });
    expect(parsed?.weddingId).toBe("wedding_1");
    expect(parsed?.amountPaise).toBe(29900);
    expect(isCaptureEvent("payment.captured")).toBe(true);
    expect(isRefundEvent("refund.processed")).toBe(true);
    expect(isDuplicateCapture(["pay_1"], "pay_1")).toBe(true);
    expect(amountsMatch(29900, 29900)).toBe(true);
    expect(amountsMatch(29900, 100)).toBe(false);
  });
});

describe("site pricing", () => {
  it("sets site price to ₹1,499 (149900 paise) across constants and defaults", () => {
    expect(PRICE_INR).toBe(1499);
    expect(DEFAULT_REFERRAL_SETTINGS.sitePricePaise).toBe(149900);
    expect(mergeSettings(null).sitePricePaise).toBe(149900);
    expect(checkoutAmountPaise(DEFAULT_REFERRAL_SETTINGS, false)).toBe(149900);
  });
});

describe("referral phase rules", () => {
  it("pays ₹299 for the first 10 sales and ₹499 after that", () => {
    for (let prior = 0; prior < 10; prior += 1) {
      expect(phaseForNextSale(prior, settings)).toBe(1);
    }
    expect(phaseForNextSale(10, settings)).toBe(2);
    expect(phaseForNextSale(25, settings)).toBe(2);
    const first = evaluateCommission({
      settings,
      hasReferrer: true,
      self: false,
      alreadyHasActiveCommission: false,
      priorNonReversed: 0,
      salePaise: 299900,
    });
    const later = evaluateCommission({
      settings,
      hasReferrer: true,
      self: false,
      alreadyHasActiveCommission: false,
      priorNonReversed: 10,
      salePaise: 299900,
    });
    expect(first).toEqual({ ok: true, phase: 1, amountPaise: 29900 });
    expect(later).toEqual({ ok: true, phase: 2, amountPaise: 49900 });
  });

  it("lets an admin force a global phase", () => {
    const forced = mergeSettings({ forcedPhase: 2 });
    expect(phaseForNextSale(0, forced)).toBe(2);
    const back = mergeSettings({ forcedPhase: 1 });
    expect(phaseForNextSale(40, back)).toBe(1);
  });

  it("blocks self-referral and a second commission for the same wedding", () => {
    expect(
      evaluateCommission({
        settings,
        hasReferrer: true,
        self: true,
        alreadyHasActiveCommission: false,
        priorNonReversed: 0,
        salePaise: 299900,
      }).ok,
    ).toBe(false);
    expect(
      evaluateCommission({
        settings,
        hasReferrer: true,
        self: false,
        alreadyHasActiveCommission: true,
        priorNonReversed: 1,
        salePaise: 299900,
      }),
    ).toMatchObject({ ok: false, reason: "duplicate" });
  });

  it("keeps the referred-customer discount off unless an admin enables it", () => {
    expect(checkoutAmountPaise(settings, true)).toBe(149900);
    const on = mergeSettings({ discountEnabled: true, discountPaise: 10000 });
    expect(checkoutAmountPaise(on, false)).toBe(149900);
    expect(checkoutAmountPaise(on, true)).toBe(139900);
  });

  it("prefers the checkout code, then the saved referrer, then the cookie", () => {
    const people = {
      AAA111: { id: "u1", email: "a@example.com" },
      BBB222: { id: "u2", email: "b@example.com" },
    };
    const picked = pickReferralCode({
      explicitCode: "bbb222",
      savedCode: "AAA111",
      cookieCode: "AAA111",
      payerUserId: "buyer",
      payerEmail: "buyer@example.com",
      findReferrer: (code) => people[code as keyof typeof people] || null,
    });
    expect(picked).toEqual({ code: "BBB222", referrerId: "u2" });
    const self = pickReferralCode({
      explicitCode: "AAA111",
      payerUserId: "u1",
      payerEmail: "a@example.com",
      findReferrer: (code) => people[code as keyof typeof people] || null,
    });
    expect(self).toBeNull();
  });

  it("approves a commission only after the refund window", () => {
    const createdAt = new Date("2026-01-01T00:00:00.000Z").toISOString();
    const inside = Date.parse("2026-01-03T00:00:00.000Z");
    const after = Date.parse("2026-01-08T00:00:00.000Z");
    expect(
      shouldApproveCommission({
        status: "pending",
        createdAt,
        nowMs: inside,
        refundWindowDays: 7,
        refunded: false,
      }),
    ).toBe(false);
    expect(
      shouldApproveCommission({
        status: "pending",
        createdAt,
        nowMs: after,
        refundWindowDays: 7,
        refunded: false,
      }),
    ).toBe(true);
    expect(
      shouldApproveCommission({
        status: "pending",
        createdAt,
        nowMs: after,
        refundWindowDays: 7,
        refunded: true,
      }),
    ).toBe(false);
  });
});

describe("site pricing", () => {
  it("sets site price to ₹1,499 (149900 paise) across constants and defaults", () => {
    expect(PRICE_INR).toBe(1499);
    expect(DEFAULT_REFERRAL_SETTINGS.sitePricePaise).toBe(149900);
    expect(mergeSettings(null).sitePricePaise).toBe(149900);
    expect(checkoutAmountPaise(DEFAULT_REFERRAL_SETTINGS, false)).toBe(149900);
  });
});
