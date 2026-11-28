"use client";

import { Download, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { InlineConfirm } from "@modaflow/ui/components/inline-confirm";
import { deleteBackupAction, downloadBackupAction } from "@/actions/backups";
import { RestoreDialog } from "./restore-dialog";

const btn = "inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-bold disabled:opacity-60";

export function BackupActions({
  id,
  label,
  downloadable,
  deletable,
  restorable,
}: {
  id: string;
  label: string;
  downloadable: boolean;
  deletable: boolean;
  restorable: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function download() {
    setError(null);
    start(async () => {
      const res = await downloadBackupAction(id);
      if (res.ok) window.location.assign(res.data.url);
      else setError(res.message);
    });
  }

  function remove() {
    setError(null);
    start(async () => {
      const res = await deleteBackupAction(id);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <div className="grid justify-items-start gap-1 sm:justify-items-end">
      <div className="flex flex-wrap gap-1.5">
        {restorable && <RestoreDialog id={id} label={label} />}
        {downloadable && (
          <button type="button" onClick={download} disabled={pending} className={btn}>
            <Download className="size-3.5" aria-hidden="true" /> Descargar
          </button>
        )}
        {deletable && (
          <InlineConfirm
            trigger={
              <>
                <Trash2 className="size-3.5" aria-hidden="true" /> Eliminar
              </>
            }
            question="Se borra también su archivo del S3 y no se puede deshacer."
            confirmLabel="Sí, eliminar"
            onConfirm={remove}
            pending={pending}
            disabled={pending}
            triggerClassName={`${btn} text-destructive`}
          />
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
