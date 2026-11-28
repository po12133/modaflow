import { cookies } from "next/headers";
import { AuthHeader } from "@modaflow/ui/components/auth-card";
import { PLAN_INTENT_COOKIE } from "@/config/plan-intent";

export const TRIAL_INTRO = "Después configuras tu tienda y empiezas tu prueba gratuita de 14 días, sin tarjeta.";
const PURCHASE_INTRO = "Después pagas el plan que elegiste y, cuando lo aprobemos, configuras tu tienda.";

export async function RegisterIntro() {
  const buying = (await cookies()).has(PLAN_INTENT_COOKIE);
  return <AuthHeader title="Crea tu cuenta" description={buying ? PURCHASE_INTRO : TRIAL_INTRO} />;
}
