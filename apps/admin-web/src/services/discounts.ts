import "server-only";
import { api } from "@/lib/api";
import type { CodeUsageRow, DiscountCodeRow, PromotionRow } from "@/types/discounts";

export const getDiscountCodes = () => api<DiscountCodeRow[]>("/admin/discount-codes");
export const getCodeUsage = () => api<CodeUsageRow[]>("/admin/code-usage");
export const getPromotions = () => api<PromotionRow[]>("/admin/promotions");
