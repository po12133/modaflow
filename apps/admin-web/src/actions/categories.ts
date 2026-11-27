"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";

type Result = ActionResult<null>;

const name = z
  .string()
  .trim()
  .min(2, { error: "El nombre debe tener entre 2 y 60 caracteres." })
  .max(60, { error: "El nombre debe tener entre 2 y 60 caracteres." });
const sortOrder = z.coerce
  .number({ error: "Orden no válido." })
  .int({ error: "Orden no válido." })
  .min(0, { error: "Orden no válido." })
  .max(9999, { error: "Orden no válido." });

export async function createCategoryAction(form: FormData): Promise<Result> {
  const v = check(z.object({ name, sortOrder }), { name: text(form, "name"), sortOrder: text(form, "sortOrder") || "100" });
  return v.ok ? mutate("/admin/categories", "POST", v.data) : v;
}

export async function updateCategoryAction(id: string, form: FormData): Promise<Result> {
  const target = check(uuid, id);
  if (!target.ok) return target;
  const v = check(z.object({ name, sortOrder, isActive: z.boolean() }), {
    name: text(form, "name"),
    sortOrder: text(form, "sortOrder"),
    isActive: form.get("isActive") === "on",
  });
  return v.ok ? mutate(`/admin/categories/${target.data}`, "PATCH", v.data) : v;
}

export async function deleteCategoryAction(id: string): Promise<Result> {
  const target = check(uuid, id);
  if (!target.ok) return target;
  return mutate(`/admin/categories/${target.data}`, "DELETE");
}
