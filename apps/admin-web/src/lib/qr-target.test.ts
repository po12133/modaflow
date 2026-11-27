import { describe, expect, it } from "vitest";
import { isQrSlot, qrApiPath, qrUploadQuery, validQrTarget } from "./qr-target";

const version = "0b8c7a52-8f3e-4c55-9a51-2f6a7d1e9c10";

describe("qr targets", () => {
  it("builds the admin API path for plan versions and settings slots", () => {
    expect(qrApiPath({ version })).toBe(`/admin/settings/plan-qrs/${version}`);
    expect(qrApiPath({ slot: "plan-change" })).toBe("/admin/settings/payment-qr/plan-change");
  });

  it("builds the upload query", () => {
    expect(qrUploadQuery({ version })).toBe(`version=${version}`);
    expect(qrUploadQuery({ slot: "discounts" })).toBe("slot=discounts");
  });

  it("rejects unknown slots and malformed versions", () => {
    expect(isQrSlot("general")).toBe(true);
    expect(isQrSlot("otros")).toBe(false);
    expect(validQrTarget({ version: "x" })).toBe(false);
    expect(validQrTarget({ version })).toBe(true);
    expect(validQrTarget({ slot: "discounts" })).toBe(true);
    expect(validQrTarget(undefined)).toBe(false);
    expect(validQrTarget(null)).toBe(false);
    expect(validQrTarget({ slot: 5 })).toBe(false);
  });
});
