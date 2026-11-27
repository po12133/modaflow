import { LoaderCircle, Sparkles, WandSparkles } from "lucide-react";
import { Button } from "@modaflow/ui/components/ui/button";
import { cn } from "@modaflow/ui/lib/utils";
import { aiBlockedReason, aiUsageText } from "@/lib/product-form";
import type { AiUsage } from "@/types";
import type { Photo } from "@/types/product-photos";
import type { AiNote } from "@/types/product-form";
import { PhotoUploader } from "./photo-uploader";

interface Props {
  productId: string;
  photos: Photo[];
  onPhotosChange: (update: (prev: Photo[]) => Photo[]) => void;
  primaryKey: string | null;
  onPrimaryChange: (key: string | null) => void;
  canOperate: boolean;
  showAi: boolean;
  uploading: boolean;
  usage: AiUsage | null;
  analyzing: boolean;
  note: AiNote | null;
  onAnalyze: () => void;
}

const NOTE_TONES = {
  ok: "bg-success/10 text-success-foreground",
  warn: "bg-amber/10 text-[#7a4f00]",
  error: "bg-destructive/5 text-destructive",
};

export function ProductPhotosSection({
  productId,
  photos,
  onPhotosChange,
  primaryKey,
  onPrimaryChange,
  canOperate,
  showAi,
  uploading,
  usage,
  analyzing,
  note,
  onAnalyze,
}: Props) {
  const blocked = aiBlockedReason(usage);
  return (
    <section aria-labelledby="photos-title" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <h2 id="photos-title" className="font-extrabold">
        Fotos de la prenda
      </h2>
      <PhotoUploader
        productId={productId}
        photos={photos}
        onChange={onPhotosChange}
        primaryKey={primaryKey}
        onPrimaryChange={onPrimaryChange}
        disabled={!canOperate}
      />
      {showAi && (
        <div className="grid gap-2 rounded-xl bg-secondary/60 p-3">
          <Button
            type="button"
            size="lg"
            onClick={onAnalyze}
            disabled={analyzing || uploading || Boolean(blocked) || !canOperate}
            className="h-12 bg-brand-gradient text-base font-bold"
          >
            {analyzing ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <WandSparkles aria-hidden="true" />}
            {analyzing ? "Analizando la prenda…" : "Analizar con IA"}
          </Button>
          <p className="text-center text-xs text-muted-foreground" aria-live="polite">
            {blocked ?? (usage ? aiUsageText(usage) : "")}
          </p>
        </div>
      )}
      {note && (
        <p
          role={note.tone === "error" ? "alert" : "status"}
          className={cn("flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold", NOTE_TONES[note.tone])}
        >
          <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {note.text}
        </p>
      )}
    </section>
  );
}
