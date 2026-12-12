import { describe, expect, it } from "vitest";
import { guestMaxParty, sanitizeGuestName, shouldNoindex } from "@/lib/invite/guest";

describe("sanitizeGuestName", () => {
  it("trims, strips control chars and tags, caps length", () => {
    expect(sanitizeGuestName("  Rohan <b>Sharma</b>  ")).toBe("Rohan Sharma");
    expect(sanitizeGuestName("a".repeat(50)).length).toBe(40);
    expect(sanitizeGuestName("प्रिय\tअतिथि")).toBe("प्रिय अतिथि");
    expect(sanitizeGuestName("evil\u0000name")).toBe("evil name");
  });
});

describe("guestMaxParty", () => {
  it("prefers guest row cap", () => {
    expect(guestMaxParty({ maxGuests: 3 }, 10)).toBe(3);
    expect(guestMaxParty(null, 10)).toBe(10);
    expect(guestMaxParty({ maxGuests: 99 }, 10)).toBe(50);
  });
});

describe("shouldNoindex", () => {
  it("flags personalised query params", () => {
    expect(shouldNoindex({ g: "tok" })).toBe(true);
    expect(shouldNoindex({ to: "Rohan" })).toBe(true);
    expect(shouldNoindex({})).toBe(false);
  });
});