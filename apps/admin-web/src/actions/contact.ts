"use server";

import type { ActionResult } from "@modaflow/ui/types/actions";
import { mutate, uuid } from "@/lib/actions";
import type { ContactStatus } from "@/types/contact";

export async function setContactStatusAction(id: string, status: ContactStatus): Promise<ActionResult<null>> {
  if (!uuid.safeParse(id).success || (status !== "NEW" && status !== "ATTENDED")) return { ok: false, message: "Mensaje no válido." };
  const res = await mutate(`/admin/contact-messages/${id}`, "PATCH", { status });
  return res.ok ? { ok: true, data: null } : res;
}
