import "server-only";
import { api, ApiError } from "@/lib/api";
import { isUuid, type QueryParams, toQuery } from "@/lib/query";
import type { Paginated, PosProduct, Receipt, SaleDetail, SalesList } from "@/types";

async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const getSales = (params: QueryParams) => api<SalesList>(`/sales?${toQuery(params, { pageSize: "20" })}`);

export const getSale = (id: string) => (isUuid(id) ? orNull(api<SaleDetail>(`/sales/${id}`)) : Promise.resolve(null));

export const getSaleReceipt = (id: string) => (isUuid(id) ? orNull(api<Receipt>(`/sales/${id}/receipt`)) : Promise.resolve(null));

export const getPublicReceipt = (token: string) => orNull(api<Receipt>(`/receipts/${encodeURIComponent(token)}`, { auth: false }));

export const getPosProducts = () => api<Paginated<PosProduct>>("/pos/products?pageSize=24");
