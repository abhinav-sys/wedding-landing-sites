import { describe, expect, it } from "vitest";
import { commonMessages } from "@/lib/i18n/messages/common";
import { createT, formatDate, formatNumber, registerMessages } from "@/lib/i18n";

describe("i18n scaffold", () => {
  it("keeps en/hi key parity with no empty strings", () => {
    const enKeys = Object.keys(commonMessages.en).sort();
    const hiKeys = Object.keys(commonMessages.hi).sort();
    expect(hiKeys).toEqual(enKeys);
    for (const key of enKeys) {
      expect(commonMessages.en[key as keyof typeof commonMessages.en].trim().length).toBeGreaterThan(
        0,
      );
      expect(commonMessages.hi[key as keyof typeof commonMessages.hi].trim().length).toBeGreaterThan(
        0,
      );
    }
  });

  it("interpolates variables and supports scoped registration", () => {
    registerMessages("royal-temple-test", {
      en: { "test.hello": "Hello, {name}" },
      hi: { "test.hello": "नमस्ते, {name}" },
    });
    const tEn = createT("en");
    const tHi = createT("hi");
    expect(tEn("test.hello", { name: "Vihaan" })).toBe("Hello, Vihaan");
    expect(tHi("test.hello", { name: "विहान" })).toBe("नमस्ते, विहान");
    expect(tEn("rsvp.send")).toBe("Send my RSVP");
  });

  it("picks up messages registered after createT()", () => {
    const t = createT("en");
    registerMessages("late-scope", {
      en: { "late.key": "Late value" },
      hi: { "late.key": "देर से" },
    });
    expect(t("late.key")).toBe("Late value");
  });

  it("formats dates and numbers for en/hi", () => {
    expect(formatDate("2027-02-14T18:30:00+05:30", "en")).toMatch(/2027|February|Feb/i);
    expect(formatNumber(1100, "en")).toMatch(/1/);
    expect(formatNumber(1100, "hi")).toMatch(/1/);
  });
});
