import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import path from "path";
import { beforeAll, describe, expect, it } from "vitest";
import type * as Store from "@/lib/store-local";

let store: typeof Store;
const dir = mkdtempSync(path.join(tmpdir(), "kalash-store-"));

beforeAll(async () => {
  process.env.KALASH_DATA_DIR = dir;
  process.env.ADMIN_EMAIL = "admin@example.com";
  store = await import("@/lib/store-local");
});

describe("local payment and referral ledger", () => {
  it("pays phase 1 then phase 2, once per wedding, and reverses on refund", async () => {
    const referrer = await store.upsertUser("referrer@example.com", "Referrer");
    const buyer = await store.upsertUser("buyer@example.com", "Buyer");
    await store.attributeReferral(buyer.id, referrer.referralCode);
    expect(await store.attributeReferral(buyer.id, referrer.referralCode)).toMatchObject({
      ok: false,
      reason: "already_attributed",
    });
    expect(await store.attributeReferral(referrer.id, referrer.referralCode)).toMatchObject({
      ok: false,
      reason: "self",
    });

    const commissions: number[] = [];
    let firstWeddingId = "";
    let firstPaymentId = "";
    for (let i = 0; i < 11; i += 1) {
      const wedding = await store.createWedding({
        userId: buyer.id,
        templateId: "royal-temple",
        data: { groomName: `G${i}`, brideName: `B${i}` },
        slug: `couple-${i}`,
      });
      const assigned = await store.assignWeddingReferral({
        weddingId: wedding.id,
        payerUserId: buyer.id,
        explicitCode: referrer.referralCode,
      });
      expect(assigned?.amountPaise).toBe(149900);
      expect(assigned?.discountPaise).toBe(0);
      const paymentId = `pay_case_${i}`;
      const paid = await store.markPaid(wedding.id, {
        method: "razorpay",
        paymentId,
        orderId: `order_case_${i}`,
        amountPaise: assigned?.amountPaise,
      });
      expect(paid?.fresh).toBe(true);
      if (i === 0) {
        firstWeddingId = wedding.id;
        firstPaymentId = paymentId;
      }
      const again = await store.markPaid(wedding.id, {
        method: "razorpay",
        paymentId,
        orderId: `order_case_${i}`,
      });
      expect(again?.fresh).toBe(false);
      const dash = await store.referralDashboard(referrer.id);
      commissions.push(dash?.ledger[0]?.amountPaise || 0);
    }

    expect(commissions.slice(0, 10).every((amount) => amount === 29900)).toBe(true);
    expect(commissions[10]).toBe(29900); // phase 2, capped at 20% of ₹1,499
    const dash = await store.referralDashboard(referrer.id);
    expect(dash?.paidSales).toBe(11);
    expect(dash?.nextPhase).toBe(2);

    const selfWedding = await store.createWedding({
      userId: referrer.id,
      templateId: "lotus-pond",
      slug: "self-sale",
    });
    const selfAssigned = await store.assignWeddingReferral({
      weddingId: selfWedding.id,
      payerUserId: referrer.id,
      explicitCode: referrer.referralCode,
    });
    expect(selfAssigned?.code).toBe("");
    await store.markPaid(selfWedding.id, { method: "test", paymentId: "pay_self" });
    const afterSelf = await store.referralDashboard(referrer.id);
    expect(afterSelf?.paidSales).toBe(11);

    await store.refundWedding(firstWeddingId, "customer refund");
    const afterRefund = await store.referralDashboard(referrer.id);
    expect(afterRefund?.paidSales).toBe(10);
    expect(afterRefund?.ledger.find((row) => row.weddingId === firstWeddingId)?.status).toBe(
      "reversed",
    );
    const replay = await store.markPaid(firstWeddingId, {
      method: "razorpay",
      paymentId: firstPaymentId,
    });
    expect(replay?.fresh).toBe(false);

    await store.saveReferralSettings({ refundWindowDays: 0 });
    const matured = await store.referralDashboard(referrer.id);
    expect(matured?.approvedPaise).toBeGreaterThan(0);
    const payout = await store.requestPayout(referrer.id, "referrer@okaxis");
    expect(payout.amountPaise).toBe(matured?.approvedPaise);
    await expect(store.requestPayout(referrer.id, "referrer@okaxis")).rejects.toThrow(
      /already have a payout/,
    );
    const approved = await store.setPayoutStatus(payout.id, "approved", "checked");
    expect(approved?.status).toBe("approved");
    const paid = await store.setPayoutStatus(payout.id, "paid", "utr sent");
    expect(paid?.status).toBe("paid");
    const finalDash = await store.referralDashboard(referrer.id);
    expect(finalDash?.paidOutPaise).toBe(payout.amountPaise);
    expect(finalDash?.payouts[0]?.status).toBe("paid");
  });
});

describe("guests, tokens, and analytics summary", () => {
  it("creates unique tokens, dedupes guests, and summarizes analytics", async () => {
    const owner = await store.upsertUser("guest-owner@example.com", "Owner");
    const wedding = await store.createWedding({
      userId: owner.id,
      templateId: "royal-temple",
      slug: "guest-analytics-demo",
      data: { groomName: "Vihaan", brideName: "Ananya" },
    });

    const created = await store.createGuests(wedding.id, [
      { name: "Rohan Sharma", phone: "+91 90000 11111", maxGuests: 4 },
      { name: "Rohan Sharma", phone: "919000011111" },
      { name: "Priya", group: "college" },
    ]);
    expect(created).toHaveLength(2);
    expect(created[0].token).toHaveLength(24);
    expect(created[1].token).toHaveLength(24);
    expect(created[0].token).not.toBe(created[1].token);

    const listed = await store.listGuests(wedding.id);
    expect(listed).toHaveLength(2);

    const byToken = await store.getGuestByToken(wedding.slug, created[0].token);
    expect(byToken?.name).toBe("Rohan Sharma");
    await store.markGuestOpened(created[0].id);
    const opened = await store.getGuestByToken(wedding.id, created[0].token);
    expect(opened?.openedAt).toBeTruthy();

    await store.recordAnalytics({
      weddingId: wedding.id,
      type: "view",
      sessionId: "sess-a",
      device: "m",
    });
    await store.recordAnalytics({
      weddingId: wedding.id,
      type: "view",
      sessionId: "sess-b",
      device: "d",
    });
    await store.recordAnalytics({
      weddingId: wedding.id,
      type: "open",
      sessionId: "sess-a",
      device: "m",
      guestId: created[0].id,
    });
    await store.recordAnalytics({
      weddingId: wedding.id,
      type: "rsvp",
      sessionId: "sess-a",
      device: "m",
    });

    const summary = await store.analyticsSummary(wedding.id, "1970-01-01T00:00:00.000Z");
    expect(summary.views).toBe(2);
    expect(summary.uniqueVisitors).toBe(2);
    expect(summary.opens).toBe(1);
    expect(summary.rsvps).toBe(1);
    expect(summary.byDevice.m).toBeGreaterThan(0);
    expect(summary.byGuestOpened).toBe(1);

    const renamed = await store.changeSlug(wedding.id, "vihaan-ananya-jaipur");
    expect(renamed?.slug).toBe("vihaan-ananya-jaipur");
    expect(renamed?.previousSlugs).toContain("guest-analytics-demo");
    const viaOld = await store.getWeddingByPreviousSlug("guest-analytics-demo");
    expect(viaOld?.id).toBe(wedding.id);
    await expect(store.changeSlug(wedding.id, "admin")).rejects.toThrow(/reserved/i);
    expect(await store.isSlugAvailable("privacy")).toBe(false);
  });
});
