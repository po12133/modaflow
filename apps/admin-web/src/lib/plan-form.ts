import { text } from "@/lib/actions";

export function planBody(form: FormData) {
  const num = (k: string) => (text(form, k) === "" ? undefined : Number(text(form, k)));
  const bool = (k: string) => form.get(k) === "on";
  return {
    name: text(form, "name").trim(),
    tagline: text(form, "tagline").trim(),
    priceCents: num("price") === undefined ? undefined : Math.round(num("price")! * 100),
    maxProducts: num("maxProducts"),
    aiAnalysesLimit: num("aiAnalysesLimit"),
    maxUsers: num("maxUsers"),
    maxBranches: num("maxBranches"),
    sortOrder: num("sortOrder"),
    inventoryAndSales: bool("inventoryAndSales"),
    advancedReports: bool("advancedReports"),
    advancedManagement: bool("advancedManagement"),
    onlineCatalog: text(form, "onlineCatalog"),
    isActive: bool("isActive"),
    isRecommended: bool("isRecommended"),
    highlights: text(form, "highlights").split("\n").map((h) => h.trim()).filter(Boolean),
    reason: text(form, "reason"),
  };
}

export const invalidPrice = (priceCents: number | undefined) => priceCents !== undefined && (!Number.isFinite(priceCents) || priceCents < 0);
