import { describe, expect, it } from "vitest";
import { cashShortcuts, cashState, parseReceived } from "./cash";

describe("cash payments", () => {
  it("parses the amount received", () => {
    expect(parseReceived("")).toBeNull();
    expect(parseReceived("100")).toBe(10000);
    expect(parseReceived("12,5")).toBe(1250);
    expect(parseReceived("abc")).toBe(-1);
  });

  it("computes the change or flags a short payment", () => {
    expect(cashState("", 9000)).toEqual({ invalid: false, changeCents: null });
    expect(cashState("100", 9000)).toEqual({ invalid: false, changeCents: 1000 });
    expect(cashState("50", 9000)).toEqual({ invalid: true, changeCents: null });
    expect(cashState("abc", 9000).invalid).toBe(true);
  });

  it("offers the exact amount and the bills that cover the total", () => {
    expect(cashShortcuts(9000)).toEqual([9000, 10000, 20000]);
    expect(cashShortcuts(5000)).toEqual([5000, 10000, 20000]);
    expect(cashShortcuts(25000)).toEqual([25000]);
  });
});
