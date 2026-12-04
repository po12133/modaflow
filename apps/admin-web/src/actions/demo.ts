"use server";

import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, uuid } from "@/lib/actions";
import type { DemoMode, DemoView } from "@/types/demo";

export async function convertToDemoAction(tenantId: string): Promise<ActionResult<DemoView>> {
  const v = check(uuid, tenantId);
  return v.ok ? mutate<DemoView>("/admin/demo", "POST", { tenantId }) : v;
}

export async function saveDemoBaseAction(): Promise<ActionResult<DemoView>> {
  return mutate<DemoView>("/admin/demo/base", "POST");
}

export async function restoreDemoAction(): Promise<ActionResult<DemoView>> {
  return mutate<DemoView>("/admin/demo/restore", "POST");
}

export async function setDemoModeAction(mode: DemoMode): Promise<ActionResult<DemoView>> {
  return mutate<DemoView>("/admin/demo/mode", "PUT", { mode });
}

export async function releaseDemoAction(): Promise<ActionResult<DemoView>> {
  return mutate<DemoView>("/admin/demo", "DELETE");
}

export async function exportDemoAction(): Promise<ActionResult<{ url: string; fileName: string }>> {
  return mutate<{ url: string; fileName: string }>("/admin/demo/export", "POST");
}
