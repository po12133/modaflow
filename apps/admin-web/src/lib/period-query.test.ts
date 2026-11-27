import { describe, expect, it } from "vitest";
import { formatBytes, modelLabel } from "./consumption-format";
import { periodQuery } from "./period-query";

describe("period query", () => {
  it("accepts known periods and falls back otherwise", () => {
    expect(periodQuery({ period: "last7" })).toEqual({ period: "last7" });
    expect(periodQuery({ period: "siempre" })).toEqual({ period: "this_month" });
    expect(periodQuery({}, "today")).toEqual({ period: "today" });
  });

  it("requires both dates for a custom range", () => {
    expect(periodQuery({ period: "custom", from: "2026-11-01", to: "2026-11-27" })).toEqual({ period: "custom", from: "2026-11-01", to: "2026-11-27" });
    expect(periodQuery({ period: "custom", from: "2026-11-01" })).toEqual({ period: "this_month" });
  });
});

describe("consumption format", () => {
  it("formats sizes and model names", () => {
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(formatBytes(3 * 1024 ** 3)).toBe("3.00 GB");
    expect(modelLabel("claude-opus-5-5")).toBe("Claude Opus 5.5");
    expect(modelLabel("otro-modelo")).toBe("otro-modelo");
    expect(modelLabel(null)).toBe("—");
  });
});
