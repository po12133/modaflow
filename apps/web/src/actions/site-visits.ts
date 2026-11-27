"use server";

import { z } from "zod";
import { api } from "@/lib/api";

const visitSchema = z.object({
  path: z.string().max(200),
  visitorId: z.string().regex(/^[A-Za-z0-9-]{8,40}$/),
  referrer: z.string().max(500).optional(),
  utmSource: z.string().max(60).optional(),
});

/** Anonymous visit to ModaFlow's public pages: failures are ignored so they never affect the visitor. */
export async function trackSiteVisitAction(input: z.input<typeof visitSchema>): Promise<void> {
  const parsed = visitSchema.safeParse(input);
  if (!parsed.success) return;
  try {
    await api("/site/visits", { method: "POST", body: parsed.data, auth: false });
  } catch {
    return;
  }
}
