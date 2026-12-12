import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/store", () => ({
  listWeddingsForUser: vi.fn(),
}));

import { listWeddingsForUser } from "@/lib/store";
import { canUseReferrals } from "@/lib/referral-access";

const listMock = vi.mocked(listWeddingsForUser);

describe("canUseReferrals", () => {
  beforeEach(() => {
    listMock.mockReset();
  });

  it("returns false with no weddings", async () => {
    listMock.mockResolvedValue([]);
    await expect(canUseReferrals("u1")).resolves.toBe(false);
  });

  it("returns false when only unpaid or refunded weddings exist", async () => {
    listMock.mockResolvedValue([
      { paymentStatus: "unpaid", refunded: false } as never,
      { paymentStatus: "paid", refunded: true } as never,
      { paymentStatus: "upi_pending", refunded: false } as never,
    ]);
    await expect(canUseReferrals("u1")).resolves.toBe(false);
  });

  it("returns true when at least one paid non-refunded wedding exists", async () => {
    listMock.mockResolvedValue([
      { paymentStatus: "unpaid", refunded: false } as never,
      { paymentStatus: "paid", refunded: false } as never,
    ]);
    await expect(canUseReferrals("u1")).resolves.toBe(true);
  });
});