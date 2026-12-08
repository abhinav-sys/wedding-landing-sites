import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  requireSession: vi.fn(),
}));

vi.mock("@/lib/referral-access", () => ({
  canUseReferrals: vi.fn(),
}));

vi.mock("@/lib/store", () => ({
  requestPayout: vi.fn(),
}));

import { requireSession } from "@/lib/auth";
import { canUseReferrals } from "@/lib/referral-access";
import { POST } from "@/app/api/referral/payout/route";

const sessionMock = vi.mocked(requireSession);
const eligibleMock = vi.mocked(canUseReferrals);

describe("POST /api/referral/payout", () => {
  beforeEach(() => {
    sessionMock.mockReset();
    eligibleMock.mockReset();
  });

  it("returns 401 without a session", async () => {
    sessionMock.mockRejectedValue(new Error("UNAUTHORIZED"));
    const res = await POST(
      new Request("http://localhost/api/referral/payout", {
        method: "POST",
        body: JSON.stringify({ upiId: "test@upi" }),
      }) as never,
    );
    expect(res.status).toBe(401);
  });

  it("returns 403 referrals_locked when not eligible", async () => {
    sessionMock.mockResolvedValue({ id: "u1", email: "a@b.com", role: "customer", name: "A" });
    eligibleMock.mockResolvedValue(false);
    const res = await POST(
      new Request("http://localhost/api/referral/payout", {
        method: "POST",
        body: JSON.stringify({ upiId: "test@upi" }),
      }) as never,
    );
    expect(res.status).toBe(403);
    await expect(res.json()).resolves.toMatchObject({ error: "referrals_locked" });
  });
});