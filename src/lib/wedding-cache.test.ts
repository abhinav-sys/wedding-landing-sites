import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_COUPLE } from "@/lib/demo-data";
import type { WeddingRecord } from "@/lib/schema";
import { getOrSetWeddingCache, invalidateWeddingCache } from "@/lib/wedding-cache";

function fakeWedding(slug: string, groomName = "Akshay"): WeddingRecord {
  const now = new Date().toISOString();
  return {
    id: "wedding_test_1",
    userId: "user_1",
    slug,
    templateId: "royal-temple",
    data: {
      ...DEMO_COUPLE,
      groomName,
      brideName: "Vanshika",
    },
    paymentStatus: "paid",
    published: true,
    plan: "standard",
    utr: "",
    razorpayOrderId: "",
    razorpayPaymentId: "",
    referralCode: "",
    amountPaise: 149900,
    discountPaise: 0,
    paidAt: now,
    refunded: false,
    previousSlugs: [],
    createdAt: now,
    updatedAt: now,
  };
}

describe("wedding-cache", () => {
  beforeEach(() => {
    invalidateWeddingCache();
  });

  it("caches repeated reads for the same slug and invalidates cleanly", async () => {
    const fetcher = vi
      .fn<() => Promise<WeddingRecord | null>>()
      .mockResolvedValueOnce(fakeWedding("akshay-vanshika", "Akshay"))
      .mockResolvedValueOnce(fakeWedding("akshay-vanshika", "Akshay Updated"));

    const first = await getOrSetWeddingCache("akshay-vanshika", fetcher);
    const second = await getOrSetWeddingCache("Akshay-Vanshika", fetcher);
    expect(first?.data.groomName).toBe("Akshay");
    expect(second?.data.groomName).toBe("Akshay");
    expect(fetcher).toHaveBeenCalledTimes(1);

    invalidateWeddingCache("akshay-vanshika");
    const third = await getOrSetWeddingCache("akshay-vanshika", fetcher);
    expect(third?.data.groomName).toBe("Akshay Updated");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("bypasses cache when bypassCache is true", async () => {
    const fetcher = vi
      .fn<() => Promise<WeddingRecord | null>>()
      .mockResolvedValueOnce(fakeWedding("demo", "One"))
      .mockResolvedValueOnce(fakeWedding("demo", "Two"));

    const first = await getOrSetWeddingCache("demo", fetcher);
    const bypass = await getOrSetWeddingCache("demo", fetcher, { bypassCache: true });
    expect(first?.data.groomName).toBe("One");
    expect(bypass?.data.groomName).toBe("Two");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
