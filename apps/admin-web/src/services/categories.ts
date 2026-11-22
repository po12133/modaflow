import "server-only";
import { cache } from "react";
import { api } from "@/lib/api";
import type { AdminCategory } from "@/types/categories";

export const getAdminCategories = cache(() => api<AdminCategory[]>("/admin/categories"));
