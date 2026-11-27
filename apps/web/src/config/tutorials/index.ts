import type { Tutorial } from "@/types/tutorials";
import { PAY_PLAN, READ_REPORTS } from "./account";
import { ORDER_REQUESTS, SHARE_CATALOG } from "./catalog";
import { ADJUST_STOCK, REGISTER_GARMENT } from "./products";
import { MAKE_SALE } from "./sales";

export const TUTORIALS: readonly Tutorial[] = [REGISTER_GARMENT, MAKE_SALE, SHARE_CATALOG, ORDER_REQUESTS, ADJUST_STOCK, READ_REPORTS, PAY_PLAN];

export const findTutorial = (slug: string) => TUTORIALS.find((t) => t.slug === slug) ?? null;

export function tutorialNeighbors(slug: string) {
  const index = TUTORIALS.findIndex((t) => t.slug === slug);
  return { previous: TUTORIALS[index - 1] ?? null, next: index < 0 ? null : (TUTORIALS[index + 1] ?? null) };
}
