import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import path from "path";
import { beforeAll, describe, expect, it } from "vitest";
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
