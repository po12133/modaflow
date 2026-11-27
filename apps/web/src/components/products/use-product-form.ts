"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createProductAction, updateProductAction } from "@/actions/products";
import type { ActionResult } from "@/actions/result";
import { initialFields, productPayload, withSuggestion } from "@/lib/product-form";
import type { GarmentSuggestion, ProductDetail } from "@/types";
import type { FieldErrors, ProductFields, SetField } from "@/types/product-form";
import { newRow, type VariantMode, type VariantRow } from "./variant-editor";

interface SubmitInput {
  draftId: string;
  imageIds: string[];
  primaryImageId: string | undefined;
  aiAnalysisId: string | undefined;
}

export function useProductForm(product: ProductDetail | undefined) {
  const router = useRouter();
  const editing = Boolean(product);
  const [fields, setFields] = useState<ProductFields>(() => initialFields(product));
  const [variantMode, setVariantMode] = useState<VariantMode>(editing ? "sizes" : "single");
  const [rows, setRows] = useState<VariantRow[]>(() => (editing ? [] : [newRow("", "", 1)]));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saving, start] = useTransition();

  const setField: SetField = (key, value) => setFields((f) => ({ ...f, [key]: value }));

  function changeVariantMode(mode: VariantMode) {
    setVariantMode(mode);
    setRows(mode === "single" ? [newRow("", "", rows[0]?.quantity ?? 1)] : rows.length ? rows : [newRow("M")]);
  }

  function applySuggestion(s: GarmentSuggestion) {
    setFields((f) => withSuggestion(f, s));
    if (s.size && !editing) {
      setVariantMode("single");
      setRows((prev) => [{ ...(prev[0] ?? newRow()), size: s.size! }]);
    }
  }

  function variants() {
    const source = variantMode === "single" ? rows.slice(0, 1) : rows;
    return source.map((r) => ({ size: r.size, color: variantMode === "single" ? "" : r.color, quantity: r.quantity }));
  }

  function save(input: SubmitInput) {
    setErrors({});
    setMessage(null);
    const common = {
      ...productPayload(fields, product?.sku),
      imageIds: input.imageIds,
      primaryImageId: input.primaryImageId,
      aiAnalysisId: input.aiAnalysisId,
    };
    start(async () => {
      const result: ActionResult<{ id: string }> = product
        ? await updateProductAction(product.id, {
            ...common,
            variantsAdd: rows.filter((r) => r.size.trim() || r.color.trim()).map((r) => ({ size: r.size, color: r.color, quantity: r.quantity })),
          })
        : await createProductAction({ ...common, id: input.draftId, variants: variants() });
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        setMessage(result.message);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      router.push(`/dashboard/productos/${result.data.id}${editing ? "?guardado=1" : "?nuevo=1"}`);
    });
  }

  return {
    fields,
    setField,
    variantMode,
    changeVariantMode,
    rows,
    setRows,
    errors,
    message,
    setMessage,
    saving,
    applySuggestion,
    save,
    cancel: () => router.back(),
  };
}
