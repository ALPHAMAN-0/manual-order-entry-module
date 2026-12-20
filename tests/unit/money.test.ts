import { describe, expect, it } from "vitest";
import { formatBDT, fromPaisa, hasAtMostTwoDecimals, toPaisa } from "@/lib/money";

describe("money", () => {
  it("converts taka to whole paisa without floating point drift", () => {
    expect(toPaisa(0.1) + toPaisa(0.2)).toBe(toPaisa(0.3));
    expect(toPaisa(2250.5)).toBe(225050);
    expect(toPaisa(1.15)).toBe(115);
  });

  it("converts paisa back to taka", () => {
    expect(fromPaisa(225050)).toBe(2250.5);
  });

  it("accepts at most two decimals", () => {
    expect(hasAtMostTwoDecimals(10)).toBe(true);
    expect(hasAtMostTwoDecimals(10.55)).toBe(true);
    expect(hasAtMostTwoDecimals(1.15)).toBe(true);
    expect(hasAtMostTwoDecimals(10.555)).toBe(false);
  });

  it("formats an amount as BDT with lakh grouping", () => {
    expect(formatBDT(128500)).toBe("৳1,28,500.00");
    expect(formatBDT(0)).toBe("৳0.00");
  });
});
