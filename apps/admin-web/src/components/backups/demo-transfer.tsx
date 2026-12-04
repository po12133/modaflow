"use client";

import { Download, LoaderCircle, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { exportDemoAction } from "@/actions/demo";

const btn = "inline-flex h-11 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold disabled:opacity-60";

export function DemoTransfer({ blocked }: { blocked: { text: string; href: string; link: string } | null }) {
  const canExport = !blocked;
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function exportDemo() {
    setMessage(null);
    start(async () => {
      const res = await exportDemoAction();
      if (!res.ok) return setMessage({ ok: false, text: res.message });
      window.location.assign(res.data.url);
      setMessage({ ok: true, text: `Descargando ${res.data.fileName}.` });
    });
  }

  function importFile(file: File) {
    setMessage(null);
    start(async () => {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/demo/import", { method: "POST", body });
      const data = (await res.json().catch(() => null)) as { message?: string } | null;
      setMessage(
        res.ok
          ? { ok: true, text: "Cuenta demo importada y publicada: ya se puede entrar desde Panel demo y Catálogo demo." }
          : { ok: false, text: data?.message ?? "No se pudo importar la cuenta demo." },
      );
      if (res.ok) router.refresh();
    });
  }

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) importFile(file);
  }

  return (
    <section className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div>
        <h2 className="font-extrabold">Cuenta demo</h2>
        <p className="text-sm text-muted-foreground">
          Exporta la base guardada de la tienda demo (cuenta, productos, ventas y fotos) en un archivo .mfdemo. Al importarlo en otro servidor se crean la
          cuenta y la tienda si no existen, se guarda como base y se publica.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={exportDemo} disabled={!canExport || pending} className={btn}>
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
          Exportar cuenta demo
        </button>
        <button type="button" onClick={() => input.current?.click()} disabled={pending} className={btn}>
          <Upload className="size-4" aria-hidden="true" /> Importar cuenta demo
        </button>
        <input ref={input} type="file" accept=".mfdemo,application/octet-stream" className="hidden" onChange={pick} />
      </div>
      {blocked && (
        <p className="text-sm text-muted-foreground">
          {blocked.text}{" "}
          <Link href={blocked.href} className="font-bold text-primary hover:underline">
            {blocked.link}
          </Link>
        </p>
      )}
      {message && (
        <p role="status" className={message.ok ? "text-sm font-semibold text-success-foreground" : "text-sm font-semibold text-destructive"}>
          {message.text}
        </p>
      )}
    </section>
  );
}
