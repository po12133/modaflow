import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { planIntentCookie, PLAN_INTENT_COOKIE } from "@/config/plan-intent";
import { getMe, homeFor } from "@/lib/dal";
import { parsePlanCode, subscriptionPathFor } from "@/lib/plan-intent";

export async function GET(_request: Request, { params }: RouteContext<"/comprar/[plan]">) {
  const code = parsePlanCode((await params).plan);
  if (!code) redirect("/#planes");
  const me = await getMe();
  const home = me ? homeFor(me) : "/registro";
  if (home === "/dashboard") redirect(subscriptionPathFor(code));
  (await cookies()).set(PLAN_INTENT_COOKIE, code, planIntentCookie);
  redirect(home);
}
