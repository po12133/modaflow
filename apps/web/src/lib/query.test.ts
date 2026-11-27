import { describe, expect, it } from "vitest";
import { hrefWith, isUuid, pickParams, toQuery } from "./query";

describe("query helpers", () => {
  it("keeps only known, non-empty, trimmed and bounded values", () => {
    const params = pickParams({ search: "  blusa ", page: "", other: "x", sort: ["a", "b"] }, ["search", "page", "sort"], 3);
    expect(params).toEqual({ search: "blu", page: undefined, sort: undefined });
  });

  it("builds query strings without empty values and with extras", () => {
    expect(toQuery({ search: "jean", page: undefined }, { pageSize: "20" })).toBe("search=jean&pageSize=20");
    expect(hrefWith("/dashboard/productos", {})).toBe("/dashboard/productos");
    expect(hrefWith("/dashboard/productos", { page: "2" })).toBe("/dashboard/productos?page=2");
  });

  it("recognizes ids", () => {
    expect(isUuid("3fd79813-0000-4000-8000-000000000000")).toBe(true);
    expect(isUuid("nuevo")).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});
