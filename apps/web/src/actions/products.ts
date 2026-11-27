"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { createSchema, type ProductFormInput, type ProductUpdateInput, updateSchema } from "@/lib/product-schemas";
import type { ProductDetail } from "@/types";
import { type ActionResult, fail, zodFail } from "./result";

export async function createProductAction(input: ProductFormInput): Promise<ActionResult<{ id: string }>> {
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return zodFail(parsed.error);
  try {
    const product = await api<ProductDetail>("/products", { method: "POST", body: parsed.data });
    return { ok: true, data: { id: product.id } };
  } catch (error) {
    return fail(error);
  }
}

export async function updateProductAction(id: string, input: ProductUpdateInput): Promise<ActionResult<{ id: string }>> {
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return zodFail(parsed.error);
  const { imageIds, primaryImageId, variantsAdd, ...rest } = parsed.data;
  const fields = { ...rest, aiAnalysisId: undefined };
  try {
    await api<ProductDetail>(`/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: {
        ...fields,
        images: { imageIds, primaryImageId },
        ...(variantsAdd.length ? { variantsAdd } : {}),
      },
    });
    refresh();
    return { ok: true, data: { id } };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return { ok: false, message: "Producto no válido." };
  try {
    await api(`/products/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    return fail(error);
  }
  redirect("/dashboard/productos?eliminado=1");
}

export async function deletePendingImageAction(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return { ok: false, message: "Foto no válida." };
  try {
    await api(`/product-images/${id}`, { method: "DELETE" });
    return { ok: true, data: undefined };
  } catch (error) {
    if (error instanceof ApiError && error.code === "IMAGE_NOT_FOUND") return { ok: true, data: undefined };
    return fail(error);
  }
}
