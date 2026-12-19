import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import path from "path";
import { beforeAll, describe, expect, it } from "vitest";
import { cappedCommissionPaise } from "@/lib/referral";
import type * as Store from "@/lib/store-local";
import type { TemplateId } from "@/lib/schema";

let store: typeof Store;

beforeAll(async () => {
  process.env.KALASH_DATA_DIR = mkdtempSync(path.join(tmpdir(), "kalash-pricing-"));
  store = await import("@/lib/store-local");
});

const cases: [TemplateId, number][] = [
  ["peacock-garden", 29900],
  ["royal-temple", 149900],
  ["banyan-vows", 299900],
];

describe("per-template pricing", () => {
  it.each(cases)("%s is quoted and recorded at %i paise", async (templateId, paise) => {
    const buyer = await store.upsertUser(`${templateId}@example.com`, "Buyer");
    const wedding = await store.createWedding({ userId: buyer.id, templateId, slug: `price-${templateId}` });
    const quote = await store.assignWeddingReferral({ weddingId: wedding.id, payerUserId: buyer.id });
    expect(quote?.amountPaise).toBe(paise);
    const paid = await store.markPaid(wedding.id, { method: "upi", utr: "123456789012" });
    expect(paid?.wedding.amountPaise).toBe(paise);
  });

  it("uses the template price when an admin grants access without a quote", async () => {
    const buyer = await store.upsertUser("grant@example.com", "Buyer");
    const wedding = await store.createWedding({ userId: buyer.id, templateId: "lotus-pond", slug: "price-grant" });
    const paid = await store.markPaid(wedding.id, { method: "manual" });
    expect(paid?.wedding.amountPaise).toBe(29900);
  });
});

describe("referral commission cap", () => {
  it.each([
    [29900, 29900, 0],
    [49900, 29900, 0],
    [29900, 49900, 9900],
    [29900, 149900, 29900],
    [49900, 149900, 29900],
    [49900, 299900, 49900],
    [29900, 0, 0],
  ])("%i paise on a %i paise sale pays %i", (amount, sale, expected) => {
    expect(cappedCommissionPaise(amount, sale)).toBe(expected);
  });

  it("records no commission for a ₹299 sale", async () => {
    const referrer = await store.upsertUser("cap-ref@example.com", "Referrer");
    const buyer = await store.upsertUser("cap-buyer@example.com", "Buyer");
    const wedding = await store.createWedding({ userId: buyer.id, templateId: "lotus-pond", slug: "price-cap" });
    await store.assignWeddingReferral({
      weddingId: wedding.id,
      payerUserId: buyer.id,
      explicitCode: referrer.referralCode,
    });
    await store.markPaid(wedding.id, { method: "upi", utr: "123456789012" });
    const dash = await store.referralDashboard(referrer.id);
    expect(dash?.ledger).toEqual([]);
  });
});
