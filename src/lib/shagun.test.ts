import { describe, expect, it } from "vitest";
import {
  androidUpiIntent,
  cleanAmountNote,
  isCoupleUpiId,
  parseAmountChip,
  shagunPayUrl,
  visibleBlessings,
} from "@/lib/shagun";
import { approvedGuestPhotos, guestPhotoTooLarge, isGuestImageType } from "@/lib/guest-photos";

describe("couple shagun UPI", () => {
  it("builds a UPI link with currency and an optional amount", () => {
    const plain = shagunPayUrl({ upiId: "ananya@upi", payeeName: "Ananya Sharma" });
    expect(plain.startsWith("upi://pay?")).toBe(true);
    expect(plain).toContain("pa=ananya%40upi");
    expect(plain).toContain("pn=Ananya+Sharma");
    expect(plain).toContain("cu=INR");
    expect(plain).not.toContain("am=");

    const withAmount = shagunPayUrl({
      upiId: "ananya@upi",
      payeeName: "Ananya Sharma",
      amountInr: 501,
    });
    expect(withAmount).toContain("am=501");
    expect(androidUpiIntent(withAmount)).toBe(`intent://${withAmount.slice("upi://".length)}#Intent;scheme=upi;end`);
  });

  it("rejects a bad UPI id and a huge chip", () => {
    expect(isCoupleUpiId("ananya@upi")).toBe(true);
    expect(isCoupleUpiId("not an upi")).toBe(false);
    expect(parseAmountChip("501")).toBe(501);
    expect(parseAmountChip("0")).toBeNull();
    expect(parseAmountChip("nope")).toBeNull();
    expect(cleanAmountNote("  ₹501 sent  ")).toBe("₹501 sent");
  });

  it("hides blessings the couple turned off and keeps only approved photos", () => {
    expect(
      visibleBlessings([
        { id: "a", hidden: false },
        { id: "b", hidden: true },
      ]).map((row) => row.id),
    ).toEqual(["a"]);
    expect(
      approvedGuestPhotos([
        { status: "pending" },
        { status: "approved" },
        { status: "rejected" },
      ]),
    ).toHaveLength(1);
    expect(isGuestImageType("image/jpeg")).toBe(true);
    expect(isGuestImageType("image/svg+xml")).toBe(false);
    expect(guestPhotoTooLarge(3 * 1024 * 1024)).toBe(true);
  });
});
