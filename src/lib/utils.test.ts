import { describe, expect, it } from "vitest";
import { formatEventsSummary, whatsappLink } from "@/lib/utils";

const WA_RE = /^https:\/\/wa\.me\/(\d{10,15})?\?text=/;

describe("whatsappLink", () => {
  it("omits phone when empty or placeholder lacks digits", () => {
    expect(whatsappLink("", "Hi there")).toBe("https://wa.me/?text=Hi%20there");
    expect(whatsappLink("+91XXXXXXXXXX", "Hi there")).toBe("https://wa.me/?text=Hi%20there");
    expect(whatsappLink("12345", "Hi")).toMatch(WA_RE);
  });

  it("prefixes 91 for 10-digit Indian mobile numbers", () => {
    const href = whatsappLink("9876543210", "Namaste");
    expect(href).toBe("https://wa.me/919876543210?text=Namaste");
    expect(href).toMatch(WA_RE);
  });

  it("strips formatting characters and preserves country code", () => {
    const href = whatsappLink("+91 98765-43210", "RSVP yes");
    expect(href).toBe("https://wa.me/919876543210?text=RSVP%20yes");
    expect(href).toMatch(WA_RE);
  });
});

describe("formatEventsSummary", () => {
  it("formats multi-day same-month schedule with event count", () => {
    const out = formatEventsSummary(
      [
        { date: "2027-02-12" },
        { date: "2027-02-13" },
        { date: "2027-02-14" },
        { date: "2027-02-15" },
      ],
      "2027-02-14",
    );
    expect(out).toBe("12–15 February 2027 · 4 events");
  });

  it("handles single event and cross-month ranges", () => {
    expect(formatEventsSummary([{ date: "2027-02-14" }], "2027-02-14")).toBe(
      "14 February 2027 · 1 event",
    );
    expect(
      formatEventsSummary([{ date: "2027-01-30" }, { date: "2027-02-02" }], "2027-02-02"),
    ).toBe("30 January–2 February 2027 · 2 events");
  });
});
