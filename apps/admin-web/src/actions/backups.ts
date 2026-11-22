"use server";

import { redirect } from "next/navigation";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";

export async function createBackupAction(): Promise<ActionResult<{ id: string }>> {
  return mutate<{ id: string }>("/admin/backups", "POST");
}

export async function downloadBackupAction(id: string): Promise<ActionResult<{ url: string; fileName: string }>> {
  const v = check(uuid, id);
  return v.ok ? mutate<{ url: string; fileName: string }>(`/admin/backups/${id}/download`, "POST") : v;
}

export async function deleteBackupAction(id: string): Promise<ActionResult<null>> {
  const v = check(uuid, id);
  return v.ok ? mutate(`/admin/backups/${id}`, "DELETE") : v;
}

export async function restoreBackupAction(id: string, form: FormData): Promise<ActionResult<null>> {
  const v = check(uuid, id);
  if (!v.ok) return v;
  const confirm = text(form, "confirm").trim();
  if (confirm !== "RESTAURAR") return { ok: false, message: "Escribe RESTAURAR para confirmar." };
  const res = await mutate(`/admin/backups/${id}/restore`, "POST", { confirm, password: text(form, "password") });
  if (res.ok) redirect("/login?restaurado=1");
  return res;
}
