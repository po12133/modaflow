import { describe, expect, it } from "vitest";
import { composePhone, normalizeWhatsapp, splitPhone } from "./phone";

describe("phone numbers", () => {
  it("normalizes Bolivian mobiles to E.164", () => {
    expect(normalizeWhatsapp("70012345")).toBe("+59170012345");
    expect(normalizeWhatsapp("591 70012345")).toBe("+59170012345");
    expect(normalizeWhatsapp("+54 9 11 2345 6789")).toBe("+5491123456789");
    expect(normalizeWhatsapp("12345")).toBeNull();
    expect(normalizeWhatsapp("hola")).toBeNull();
  });

  it("composes the number from the selected country", () => {
    expect(composePhone("591", "7001 2345")).toBe("+59170012345");
    expect(composePhone("591", "59170012345")).toBe("+59170012345");
    expect(composePhone("591", "+59170012345")).toBe("+59170012345");
    expect(composePhone("591", "abc")).toBeNull();
  });

  it("splits a stored number back into country and local part", () => {
    expect(splitPhone("+59170012345")).toEqual({ dialCode: "591", local: "70012345" });
    expect(splitPhone(null).local).toBe("");
  });
});
