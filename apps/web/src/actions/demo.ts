"use server";

import { redirect } from "next/navigation";
import { api, apiRequest, persistSessionFromResponse } from "@/lib/api";
import { homeFor } from "@/lib/dal";
import type { Me } from "@/types";

export async function enterDemoAction(): Promise<void> {
  try {
    const { response } = await apiRequest("/auth/demo", { method: "POST", auth: false });
    await persistSessionFromResponse(response);
  } catch {
    redirect("/login?demo=no");
  }
  redirect(homeFor(await api<Me>("/auth/me")));
}
