import "server-only";
import { api } from "@/lib/api";
import type { CommissionsView } from "@/types/commissions";

export const getCommissions = () => api<CommissionsView>("/admin/commissions");
