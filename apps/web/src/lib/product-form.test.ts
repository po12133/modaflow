import { describe, expect, it } from "vitest";
import type { AiUsage, GarmentSuggestion } from "@/types";
import { aiBlockedReason, firstVariantError, initialFields, productPayload, suggestionNote, withSuggestion } from "./product-form";
import { unitMargin } from "./product-detail";

const suggestion = (patch: Partial<GarmentSuggestion> = {}): GarmentSuggestion => ({
  isGarment: true,
  name: "Blusa roja",
  description: "",
  garmentType: "Blusa",
  category: { id: "c1", name: "Blusas" },
  color: "Rojo",
  secondaryColors: [],
  size: null,
  style: "",
  features: [],
  tags: ["casual"],
  message: "",
  ...patch,
});

const usage = (patch: Partial<AiUsage>): AiUsage => ({
  available: true,
  aiConfigured: true,
  storageConfigured: true,
  isOperational: true,
  limit: 10,
  used: 0,
  remaining: 10,
  period: "MONTHLY",
  periodStart: "",
  periodEnd: "",
  ...patch,
});

describe("product form rules", () => {
  it("fills empty fields from an AI suggestion without losing tags", () => {
    const fields = { ...initialFields(), tags: ["verano"], description: "Mía" };
    const next = withSuggestion(fields, suggestion());
    expect(next).toMatchObject({ name: "Blusa roja", garmentType: "Blusa", color: "Rojo", categoryId: "c1", description: "Mía", tags: ["verano", "casual"] });
  });

  it("explains the AI result", () => {
    expect(suggestionNote(suggestion()).tone).toBe("ok");
    expect(suggestionNote(suggestion({ message: "Foto borrosa" }))).toEqual({ tone: "warn", text: "Foto borrosa" });
    expect(suggestionNote(suggestion({ isGarment: false })).tone).toBe("warn");
  });

  it("blocks AI when unavailable or out of credits", () => {
    expect(aiBlockedReason(null)).toMatch(/no está disponible/);
    expect(aiBlockedReason(usage({ remaining: 0 }))).toMatch(/Ya usaste/);
    expect(aiBlockedReason(usage({}))).toBeNull();
  });

  it("builds the payload and leaves an unchanged SKU out", () => {
    const fields = { ...initialFields(), salePrice: "69", secondaryColors: "Azul, , Blanco", sku: "P-1", lowStockThreshold: 0 };
    expect(productPayload(fields, undefined)).toMatchObject({ secondaryColors: ["Azul", "Blanco"], categoryId: null, sku: "P-1", lowStockThreshold: 0 });
    expect(productPayload(fields, "P-1").sku).toBe("");
  });

  it("finds the first variant error from any variant field", () => {
    expect(firstVariantError({ "variants.1.quantity": ["Ingresa la cantidad."] })).toBe("Ingresa la cantidad.");
    expect(firstVariantError({ name: ["x"] })).toBeUndefined();
  });

  it("computes the unit margin only with a purchase price", () => {
    expect(unitMargin({ salePrice: "100.00", purchasePrice: "60.00" })).toBe(40);
    expect(unitMargin({ salePrice: "100.00", purchasePrice: null })).toBeNull();
  });
});
