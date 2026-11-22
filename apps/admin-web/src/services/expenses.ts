import "server-only";
import { api } from "@/lib/api";
import { toQuery } from "@modaflow/ui/lib/query";
import type { ExpensesPage } from "@/types/expenses";

type Query = Record<string, string | number | undefined>;

export const getExpenses = (q: Query) => api<ExpensesPage>(`/admin/expenses${toQuery(q)}`);
export const getExpenseReceiptUrl = (id: string) => api<{ url: string; type: string | null }>(`/admin/expenses/${encodeURIComponent(id)}/receipt`);
