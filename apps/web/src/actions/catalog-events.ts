"use server";

import { z } from "zod";
import { api } from "@/lib/api";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const eventSchema = z.object({
  slug: z.string().regex(SLUG).max(60),
  type: z.enum(["PAGE_VIEW", "PRODUCT_VIEW", "ADD_TO_CART", "WHATSAPP_CLICK"]),
  visitorId: z.string().regex(/^[A-Za-z0-9-]{8,40}$/),
  productSlug: z.string().regex(SLUG).max(160).optional(),
  referrer: z.string().max(500).optional(),
  utmSource: z.string().max(60).optional(),
});

/** Anonymous catalog statistics: failures are ignored so they never affect the visitor. */
export async function trackCatalogEventAction(input: z.input<typeof eventSchema>): Promise<void> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return;
  const { slug, ...body } = parsed.data;
  try {
    await api(`/public/stores/${slug}/events`, { method: "POST", body, auth: false });
  } catch {
    return;
  }
}
