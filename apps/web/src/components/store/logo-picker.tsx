"use client";

import { Camera, ImagePlus, LoaderCircle, Store, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { MAX_INPUT_IMAGE_BYTES, prepareImage } from "@/lib/image-prepare";

interface LogoPickerProps {
  value: Blob | null;
  onChange: (logo: Blob | null) => void;
  disabled?: boolean;
}

const BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-xl border bg-card px-3 text-sm font-semibold text-ink-2 transition hover:bg-muted disabled:opacity-50";

export function LogoPicker({ value, onChange, disabled }: LogoPickerProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (value ? URL.createObjectURL(value) : null), [value]);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  async function pick(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("El archivo no es una imagen.");
    if (file.size > MAX_INPUT_IMAGE_BYTES) return setError("La imagen supera los 25 MB.");
    setError(null);
    setPreparing(true);
    onChange(await prepareImage(file, { maxSide: 1200, keepUnderBytes: 1_000_000 }));
    setPreparing(false);
  }

  const busy = disabled || preparing;

  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-semibold text-ink-2">
        Logo o foto de tu tienda <span className="font-normal text-muted-foreground">(opcional)</span>
      </span>
      <div className="flex items-center gap-4">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border bg-muted">
          {preparing ? (
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
          ) : preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Vista previa del logo" className="size-full object-cover" />
          ) : (
            <Store className="size-7 text-muted-foreground" aria-hidden="true" />
          )}
          {value && !busy && (
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Quitar logo"
              className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={BUTTON} disabled={busy} onClick={() => cameraRef.current?.click()}>
            <Camera className="size-4" aria-hidden="true" /> Tomar foto
          </button>
          <button type="button" className={BUTTON} disabled={busy} onClick={() => galleryRef.current?.click()}>
            <ImagePlus className="size-4" aria-hidden="true" /> {value ? "Cambiar" : "Elegir imagen"}
          </button>
        </div>
      </div>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          void pick(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        hidden
        onChange={(e) => {
          void pick(e.target.files);
          e.target.value = "";
        }}
      />
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">Puedes usar una foto del celular; la optimizamos antes de subirla.</p>
      )}
    </div>
  );
}
