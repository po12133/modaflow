"use client";

import { History, LoaderCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { restoreBackupAction } from "@/actions/backups";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@modaflow/ui/components/ui/dialog";
import { dialogField } from "../action-dialog";

export function RestoreDialog({ id, label }: { id: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(form: FormData) {
    setError(null);
    start(async () => {
      const res = await restoreBackupAction(id, form);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !pending && setOpen(v)}>
      <DialogTrigger asChild>
        <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-bold">
          <History className="size-3.5" aria-hidden="true" /> Restaurar
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>¿Restaurar el backup del {label}?</DialogTitle>
          <DialogDescription>Reemplaza TODOS los datos actuales (tiendas, usuarios, ventas, equipo y configuración) por los del backup.</DialogDescription>
        </DialogHeader>
        <ul className="grid gap-1 rounded-xl bg-amber-50 p-3 text-sm text-ink-2">
          <li>• Antes se crea un backup automático del estado actual, para poder volver atrás.</li>
          <li>• Es todo o nada: si algo falla, los datos quedan como estaban.</li>
          <li>• Se cerrarán las sesiones: entrarás con las cuentas del equipo que tenga el backup.</li>
          <li>• Si el backup viene de otro servidor, vuelve a ingresar las llaves de S3, Claude y correo en Configuración.</li>
        </ul>
        <form action={submit} className="grid gap-3">
          <label className="grid gap-1 text-sm font-semibold">
            Escribe RESTAURAR para confirmar
            <input name="confirm" required autoComplete="off" className={dialogField} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Tu contraseña
            <input name="password" type="password" required autoComplete="current-password" className={dialogField} />
          </label>
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          {pending && (
            <p role="status" className="text-sm text-muted-foreground">
              Respaldando el estado actual y restaurando… puede tardar unos minutos. No cierres esta ventana.
            </p>
          )}
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <button type="button" disabled={pending} className="h-11 rounded-xl border bg-card px-4 text-sm font-bold">
                Cancelar
              </button>
            </DialogClose>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-destructive px-4 text-sm font-bold text-white disabled:opacity-60"
            >
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              Restaurar
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
