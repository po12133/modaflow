import "server-only";
import { api } from "@/lib/api";
import type { Paginated, ProductListItem } from "@/lib/types";

export const getRecentProducts = (count: number) =>
  api<Paginated<ProductListItem>>(`/products?sort=newest&page=1&pageSize=${count}`);
