"use client";

import { LoaderCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@modaflow/ui/components/ui/button";
import { firstVariantError } from "@/lib/product-form";
import { photosFromImages } from "@/lib/product-photos";
import type { AiUsage, Category, ProductDetail } from "@/types";
import type { Photo } from "@/types/product-photos";
import { FormMessage, InactiveSubscriptionAlert, ProductLimitAlert } from "./product-form-alerts";
import { ProductDetailsSection } from "./product-details-section";
import { ProductEssentialsSection } from "./product-essentials-section";
import { ProductPhotosSection } from "./product-photos-section";
import { ProductStockSection } from "./product-stock-section";
import { useGarmentAnalysis } from "./use-garment-analysis";
import { useProductForm } from "./use-product-form";

interface Props {
  mode: "create" | "edit";
  product?: ProductDetail;
  categories: Category[];
  aiUsage: AiUsage | null;
  productLimit: { used: number; limit: number };
  canOperate: boolean;
}

export function ProductForm({ mode, product, categories, aiUsage, productLimit, canOperate }: Props) {
  const editing = mode === "edit" ? product : undefined;
  const form = useProductForm(editing);
  const ai = useGarmentAnalysis(aiUsage, form.applySuggestion);
  const [draftId] = useState(() => product?.id ?? crypto.randomUUID());
  const [photos, setPhotos] = useState<Photo[]>(() => (product ? photosFromImages(product.images) : []));
  const [primaryKey, setPrimaryKey] = useState<string | null>(() => product?.images.find((i) => i.isPrimary)?.id ?? null);
  const categoryOptions = useMemo(() => categories.map((c) => ({ id: c.id, name: c.name })), [categories]);

  const readyIds = photos.filter((p) => p.status === "ready" && p.id).map((p) => p.id!);
  const uploading = photos.some((p) => p.status === "uploading");
  const err = (field: string) => form.errors[field]?.[0];

  if (!editing && productLimit.used >= productLimit.limit) return <ProductLimitAlert limit={productLimit.limit} />;

  function submit() {
    if (uploading) return form.setMessage("Espera a que terminen de subir las fotos.");
    const primary = photos.find((p) => p.key === primaryKey && p.status === "ready" && p.id) ?? photos.find((p) => p.status === "ready" && p.id);
    form.save({ draftId, imageIds: readyIds, primaryImageId: primary?.id, aiAnalysisId: ai.analysisId });
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
    >
      {form.message && <FormMessage text={form.message} />}
      {!canOperate && <InactiveSubscriptionAlert />}
      <ProductPhotosSection
        productId={draftId}
        photos={photos}
        onPhotosChange={setPhotos}
        primaryKey={primaryKey}
        onPrimaryChange={setPrimaryKey}
        canOperate={canOperate}
        showAi={!editing && readyIds.length > 0}
        uploading={uploading}
        usage={ai.usage}
        analyzing={ai.analyzing}
        note={ai.note}
        onAnalyze={() => ai.analyze(readyIds)}
      />
      <ProductEssentialsSection
        fields={form.fields}
        setField={form.setField}
        err={err}
        categories={categoryOptions}
        currentCategory={product?.category ?? null}
      />
      <ProductStockSection
        product={editing}
        variantMode={form.variantMode}
        onVariantModeChange={form.changeVariantMode}
        rows={form.rows}
        onRowsChange={form.setRows}
        error={firstVariantError(form.errors)}
      />
      <ProductDetailsSection fields={form.fields} setField={form.setField} err={err} editing={Boolean(editing)} createdAt={product?.createdAt} />
      <div className="sticky bottom-20 z-20 flex gap-2 rounded-2xl border bg-white/95 p-2 shadow-lg backdrop-blur lg:bottom-4">
        <Button type="button" variant="outline" size="lg" className="h-12" onClick={form.cancel}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" className="h-12 flex-1 text-base font-bold" disabled={form.saving || uploading || !canOperate}>
          {form.saving && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          {form.saving ? "Guardando…" : editing ? "Guardar cambios" : "Guardar prenda"}
        </Button>
      </div>
    </form>
  );
}
