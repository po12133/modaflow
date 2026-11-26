import "server-only";
import { api } from "@/lib/api";
import type { DiscountCodeRow, ReferralRow } from "@/types/discounts";

export const getDiscountCodes = () => api<DiscountCodeRow[]>("/admin/discount-codes");
export const getReferrals = () => api<ReferralRow[]>("/admin/referrals");
