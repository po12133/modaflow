import "server-only";
import { toQuery } from "@modaflow/ui/lib/query";
import { api } from "@/lib/api";
import type { SiteAnalytics } from "@/types/site-analytics";

export const getSiteAnalytics = (q: Record<string, string | undefined>) => api<SiteAnalytics>(`/admin/site-analytics${toQuery(q)}`);
