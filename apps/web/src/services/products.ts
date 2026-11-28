import "server-only";
import { api } from "@/lib/api";
import { type QueryParams, toQuery } from "@/lib/query";
import type { FilterOptions, Paginated, ProductListItem } from "@/types";

export const getRecentProducts = (count: number) => api<Paginated<ProductListItem>>(`/products?sort=newest&page=1&pageSize=${count}`);

export const getProducts = (params: QueryParams) => api<Paginated<ProductListItem>>(`/products?${toQuery(params, { pageSize: "20" })}`);

export const getProductFilterOptions = () => api<FilterOptions>("/products/filter-options");
