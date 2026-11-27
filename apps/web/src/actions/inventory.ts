"use server";

import { refresh } from "next/cache";
import { api } from "@/lib/api";
import { type MovementInput, movementSchema } from "@/lib/product-schemas";
import type { Movement } from "@/types";
import { type ActionResult, fail, zodFail } from "./result";

export async function stockMovementAction(input: MovementInput): Promise<ActionResult<Movement>> {
  const parsed = movementSchema.safeParse(input);
  if (!parsed.success) return zodFail(parsed.error);
  const { kind, reason, reference, ...rest } = parsed.data;
  const base = { ...rest, reason: reason || null, reference: reference || null };
  const [path, body] =
    kind === "entry"
      ? ["/inventory/entries", base]
      : kind === "exit"
        ? ["/inventory/exits", base]
        : ["/inventory/adjustments", { ...base, direction: kind === "adjust_in" ? "IN" : "OUT" }];
  try {
    const movement = await api<Movement>(path, { method: "POST", body });
    refresh();
    return { ok: true, data: movement };
  } catch (error) {
    return fail(error);
  }
}
