import "server-only";
import { api } from "@/lib/api";
import type { PushClientConfig } from "@/types/push";

export async function getPushConfig(): Promise<PushClientConfig | null> {
  try {
    return (await api<{ config: PushClientConfig | null }>("/push/config")).config;
  } catch {
    return null;
  }
}
