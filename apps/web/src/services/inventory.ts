import "server-only";
import { api } from "@/lib/api";
import { type QueryParams, toQuery } from "@/lib/query";
import type { InventoryResponse, Movement, Paginated } from "@/types";

export const getInventory = (params: QueryParams) => api<InventoryResponse>(`/inventory?${toQuery(params)}`);

export const getMovements = (params: QueryParams, pageSize: number) =>
  api<Paginated<Movement>>(`/inventory/movements?${toQuery(params, { pageSize: String(pageSize) })}`);
