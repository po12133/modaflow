import { describe, expect, it } from "vitest";
import { rate, rateText, shares } from "@modaflow/ui/lib/analytics";

describe("catalog analytics", () => {
  it("computes each source's share of visitors", () => {
    expect(
      shares(
        [
          { key: "INSTAGRAM", visitors: 3 },
          { key: "DIRECT", visitors: 1 },
        ],
        { INSTAGRAM: "Instagram" },
      ),
    ).toEqual([
      { key: "INSTAGRAM", label: "Instagram", value: 3, percent: 75 },
      { key: "DIRECT", label: "DIRECT", value: 1, percent: 25 },
    ]);
    expect(shares([], {})).toEqual([]);
  });

  it("computes conversion rates", () => {
    expect(rate(1, 3)).toBe(33.3);
    expect(rate(5, 0)).toBeNull();
    expect(rateText(rate(1, 4))).toBe("25 %");
    expect(rateText(null)).toBe("—");
  });
});
