import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PLAN_INTENT_COOKIE } from "@/config/plan-intent";
import { ApiError } from "@/lib/api";
import { getMe } from "@/lib/dal";
import { parsePlanCode, subscriptionPathFor } from "@/lib/plan-intent";
import { paymentPath, purchaseStep } from "@/lib/purchase-route";
import { startCheckout } from "@/services/billing";

async function checkout(code: string): Promise<string> {
  try {
    return paymentPath((await startCheckout(code)).paymentId);
  } catch (error) {
    if (error instanceof ApiError && error.code === "ALREADY_ONBOARDED") return subscriptionPathFor(code);
    if (error instanceof ApiError && error.code === "PLAN_NOT_PAYABLE") return "/onboarding";
    throw error;
  }
}

export async function GET() {
  const store = await cookies();
  const step = purchaseStep(await getMe(), parsePlanCode(store.get(PLAN_INTENT_COOKIE)?.value));
  if (step.kind === "redirect" && step.keepIntent) redirect(step.to);
  store.delete(PLAN_INTENT_COOKIE);
  redirect(step.kind === "checkout" ? await checkout(step.code) : step.to);
}
