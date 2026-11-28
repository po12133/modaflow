import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PLAN_INTENT_COOKIE } from "@/config/plan-intent";
import { parsePlanCode, subscriptionPathFor } from "@/lib/plan-intent";

export async function GET() {
  const store = await cookies();
  const code = parsePlanCode(store.get(PLAN_INTENT_COOKIE)?.value);
  store.delete(PLAN_INTENT_COOKIE);
  redirect(code ? subscriptionPathFor(code) : "/dashboard");
}
