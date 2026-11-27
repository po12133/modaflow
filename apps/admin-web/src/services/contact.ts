import "server-only";
import { toQuery } from "@modaflow/ui/lib/query";
import { api } from "@/lib/api";
import type { ContactMessagePage } from "@/types/contact";

type Query = Record<string, string | number | undefined>;

export const getContactMessages = (q: Query) => api<ContactMessagePage>(`/admin/contact-messages${toQuery(q)}`);
