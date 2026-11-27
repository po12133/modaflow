import { ImageOff } from "lucide-react";
import type { ProductDetail } from "@/types";

export function ProductGallery({ product }: { product: ProductDetail }) {
  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  return (
    <section aria-label="Fotos" className="grid gap-2">
      <div className="aspect-[4/5] overflow-hidden rounded-2xl border bg-muted">
        {primary?.url ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL
          <img src={primary.url} alt={product.name} className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
            <span className="sr-only">Sin fotos</span>
          </span>
        )}
      </div>
      {product.images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {product.images.map((img) => (
            <li key={img.id} className="shrink-0">
              <a href={img.url ?? "#"} target="_blank" rel="noreferrer" className="block size-20 overflow-hidden rounded-xl border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- signed S3 URL */}
                <img src={img.thumbUrl ?? ""} alt="" className="size-full object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
