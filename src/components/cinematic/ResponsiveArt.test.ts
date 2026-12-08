import { describe, expect, it, vi } from "vitest";
import { handleArtImageError, toWebp, withWidth } from "./art-fallback";

describe("ResponsiveArt fallback", () => {
  it("retries plain .webp on first error without logging [art-404]", () => {
    const logger = vi.fn();
    const next = handleArtImageError("initial", "/templates/royal-temple/layers/s1-temple-540w.webp", logger);
    expect(next).toBe("webp-retry");
    expect(logger).not.toHaveBeenCalled();
  });

  it("marks failed and logs [art-404] on second error", () => {
    const logger = vi.fn();
    const next = handleArtImageError("webp-retry", "/templates/royal-temple/layers/s1-temple-540w.webp", logger);
    expect(next).toBe("failed");
    expect(logger).toHaveBeenCalledTimes(1);
    expect(logger).toHaveBeenCalledWith("[art-404]", "/templates/royal-temple/layers/s1-temple-540w.webp");
  });

  it("rewrites width tokens and formats cleanly", () => {
    expect(withWidth("/a/b-1080w.avif", 640)).toBe("/a/b-640w.avif");
    expect(toWebp("/a/b-640w.avif")).toBe("/a/b-640w.webp");
  });
});
