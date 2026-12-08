import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildSharePayload, computeCountdown } from "@/lib/invite";

describe("useCountdown phases (via computeCountdown)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns before / live / after based on target", () => {
    const target = "2027-02-14T19:30:00+05:30";
    vi.setSystemTime(new Date("2027-02-01T12:00:00+05:30"));
    const before = computeCountdown(Date.now(), target);
    expect(before.phase).toBe("before");
    expect(before.parts?.days).toBeGreaterThan(0);

    vi.setSystemTime(new Date("2027-02-14T20:00:00+05:30"));
    expect(computeCountdown(Date.now(), target).phase).toBe("live");

    vi.setSystemTime(new Date("2027-02-16T12:00:00+05:30"));
    expect(computeCountdown(Date.now(), target).phase).toBe("after");
  });
});

describe("useShare URL building", () => {
  it("builds invite and WhatsApp URLs from slug", () => {
    const { url, whatsappHref } = buildSharePayload("vihaan-ananya", "https://kalash.site");
    expect(url).toBe("https://kalash.site/w/vihaan-ananya");
    expect(whatsappHref).toContain("https://wa.me/?text=");
    expect(decodeURIComponent(whatsappHref)).toContain("/w/vihaan-ananya");
  });
});
