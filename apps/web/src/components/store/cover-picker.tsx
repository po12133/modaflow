"use client";

import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { MAX_INPUT_IMAGE_BYTES, prepareImage } from "@/lib/image-prepare";

interface CoverPickerProps {
  value: Blob | null;
  onChange: (cover: Blob | null) => void;
  disabled?: boolean;
}

export function CoverPicker({ value, onChange, disabled }: CoverPickerProps) {
  const input = useRef<HTMLInputElement>(null);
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
    onChange(await prepareImage(file, { maxSide: 1800, keepUnderBytes: 1_500_000 }));
    setPreparing(false);
  }

  return (
    <div className="grid gap-2">
      <p className="text-sm font-semibold">
        Portada <span className="font-normal text-muted-foreground">(opcional)</span>
      </p>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={disabled || preparing}
        className="relative grid aspect-[16/7] w-full place-items-center overflow-hidden rounded-2xl border border-dashed bg-muted text-sm font-semibold text-muted-foreground"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview
          <img src={preview} alt="Vista previa de la portada" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="flex items-center gap-2">
            <ImagePlus className="size-5" aria-hidden="true" /> Agregar portada
          </span>
        )}
        {preparing && (
          <span className="absolute inset-0 grid place-items-center bg-white/70">
            <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
          </span>
        )}
      </button>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void pick(e.target.files)} />
      <p className="text-xs text-muted-foreground">Imagen horizontal para el encabezado de tu catálogo y al compartir tu enlace.</p>
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          disabled={disabled}
          className="inline-flex items-center gap-1 justify-self-start text-xs font-bold text-destructive"
        >
          <X className="size-3.5" aria-hidden="true" /> Quitar portada
        </button>
      )}
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
