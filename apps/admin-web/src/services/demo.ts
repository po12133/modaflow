import "server-only";
import { api } from "@/lib/api";
import type { DemoView } from "@/types/demo";

export const getDemo = () => api<DemoView>("/admin/demo");
