import { describe, expect, it } from "vitest";
import { parsePlanCode, subscriptionPathFor } from "./plan-intent";

describe("parsePlanCode", () => {
  it("accepts plan codes", () => {
    expect(parsePlanCode("pro")).toBe("pro");
    expect(parsePlanCode(["premium", "pro"])).toBe("premium");
  });

  it("rejects missing or unsafe values", () => {
    expect(parsePlanCode(undefined)).toBeNull();
    expect(parsePlanCode("")).toBeNull();
    expect(parsePlanCode("Pro")).toBeNull();
    expect(parsePlanCode("../dashboard")).toBeNull();
    expect(parsePlanCode("https://evil.example")).toBeNull();
  });
});

describe("subscriptionPathFor", () => {
  it("points to the plan card on the subscription page", () => {
    expect(subscriptionPathFor("pro")).toBe("/dashboard/suscripcion?plan=pro#plan-pro");
  });
});
