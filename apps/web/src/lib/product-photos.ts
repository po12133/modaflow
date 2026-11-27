import type { ProductImage } from "@/lib/types";
import type { Photo } from "@/types/product-photos";

export function photosFromImages(images: ProductImage[]): Photo[] {
  return images.map((img) => ({ key: img.id, id: img.id, preview: img.thumbUrl ?? img.url ?? "", status: "ready", saved: true }));
}
