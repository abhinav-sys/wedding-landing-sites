import { describe, expect, it } from "vitest";
import { isBotUserAgent, respectDoNotTrack } from "@/lib/invite/track-utils";

describe("track-utils", () => {
  it("detects bot user agents", () => {
    expect(isBotUserAgent("Mozilla/5.0 Googlebot/2.1")).toBe(true);
    expect(isBotUserAgent("Mozilla/5.0 Chrome/120")).toBe(false);
  });

  it("respects DNT", () => {
    expect(respectDoNotTrack("1")).toBe(true);
    expect(respectDoNotTrack("0")).toBe(false);
    expect(respectDoNotTrack(null)).toBe(false);
  });
});