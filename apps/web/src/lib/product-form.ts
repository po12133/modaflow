import type { AiUsage, GarmentSuggestion, ProductDetail } from "@/types";
import type { AiNote, FieldErrors, ProductFields } from "@/types/product-form";

export function initialFields(product?: ProductDetail): ProductFields {
  return {
    name: product?.name ?? "",
    salePrice: product?.salePrice ?? "",
    purchasePrice: product?.purchasePrice ?? "",
    categoryId: product?.category?.id ?? "",
    garmentType: product?.garmentType ?? "",
    color: product?.color ?? "",
    secondaryColors: (product?.secondaryColors ?? []).join(", "),
    style: product?.style ?? "",
    brand: product?.brand ?? "",
    description: product?.description ?? "",
    tags: product?.tags ?? [],
    sku: product?.sku ?? "",
    lowStockThreshold: product?.lowStockThreshold ?? 2,
  };
}

export function withSuggestion(fields: ProductFields, s: GarmentSuggestion): ProductFields {
  return {
    ...fields,
    name: s.name || fields.name,
    description: s.description || fields.description,
    garmentType: s.garmentType || fields.garmentType,
    color: s.color || fields.color,
    secondaryColors: s.secondaryColors.length ? s.secondaryColors.join(", ") : fields.secondaryColors,
    style: s.style || fields.style,
    tags: s.tags.length ? [...new Set([...fields.tags, ...s.tags])].slice(0, 20) : fields.tags,
    categoryId: s.category?.id ?? fields.categoryId,
  };
}

export function suggestionNote(s: GarmentSuggestion): AiNote {
  if (!s.isGarment) return { tone: "warn", text: s.message || "No reconocimos una prenda en las fotos. Prueba con otra foto." };
  return { tone: s.message ? "warn" : "ok", text: s.message || "Completamos los datos con IA. Revísalos y agrega el precio y la cantidad." };
}

export function aiBlockedReason(usage: AiUsage | null): string | null {
  if (!usage?.available) return "La IA no está disponible por ahora. Completa los datos manualmente.";
  if (usage.remaining <= 0) return "Ya usaste tus escaneos con IA de este periodo. Puedes registrar la prenda manualmente.";
  return null;
}

export function aiUsageText(usage: AiUsage): string {
  return `${usage.remaining} de ${usage.limit} análisis disponibles${usage.period === "TOTAL" ? " en tu prueba" : " este mes"} · 1 análisis por prenda`;
}

export function productPayload(fields: ProductFields, originalSku: string | undefined) {
  return {
    ...fields,
    secondaryColors: fields.secondaryColors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean),
    categoryId: fields.categoryId || null,
    salePrice: String(fields.salePrice),
    purchasePrice: String(fields.purchasePrice ?? ""),
    sku: originalSku !== undefined && fields.sku === originalSku ? "" : fields.sku,
    lowStockThreshold: Number(fields.lowStockThreshold) || 0,
  };
}

export function firstVariantError(errors: FieldErrors): string | undefined {
  return errors["variants"]?.[0] ?? Object.entries(errors).find(([k]) => k.startsWith("variants"))?.[1]?.[0] ?? errors["variantsAdd"]?.[0];
}
