import type { ProductImage } from "@/lib/types";

export async function uploadProductPhoto(productId: string, blob: Blob): Promise<ProductImage> {
  const form = new FormData();
  form.append("productId", productId);
  form.append("file", blob, "foto.jpg");
  const res = await fetch("/api/product-images", { method: "POST", body: form });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body.message === "string" ? body.message : "No pudimos subir la foto.");
  return body as ProductImage;
}
