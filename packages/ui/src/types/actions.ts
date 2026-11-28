export type ActionResult<T> = { ok: true; data: T; notice?: string } | { ok: false; message: string; code?: string; details?: unknown };
