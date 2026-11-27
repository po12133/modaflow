import { describe, expect, it } from "vitest";
import { primaryChoice, SAME_AS_PRIMARY, secondaryChoice, secondaryValue } from "./store-colors";

describe("store colors", () => {
  it("shows platform colors as the ModaFlow option", () => {
    expect(primaryChoice("#5b3df5")).toBe("");
    expect(primaryChoice("#12a88f")).toBe("#12A88F");
    expect(secondaryChoice("#F24B8A", "#12A88F")).toBe("");
  });

  it("recognizes a secondary equal to the primary", () => {
    expect(secondaryChoice("#12A88F", "#12a88f")).toBe(SAME_AS_PRIMARY);
    expect(secondaryChoice("#E0444B", "#12A88F")).toBe("#E0444B");
  });

  it("sends the primary hex when the secondary is the same", () => {
    expect(secondaryValue(SAME_AS_PRIMARY, "#12A88F")).toBe("#12A88F");
    expect(secondaryValue(SAME_AS_PRIMARY, "")).toBe("#5B3DF5");
    expect(secondaryValue("#E0444B", "#12A88F")).toBe("#E0444B");
    expect(secondaryValue("", "#12A88F")).toBe("");
  });
});
