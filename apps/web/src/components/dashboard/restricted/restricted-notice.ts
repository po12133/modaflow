import type { Entitlements } from "@/types";

export function restrictedNotice(sub: Pick<Entitlements, "status" | "plan">): { title: string; body: string } {
  if (sub.status === "SUSPENDED") {
    return { title: "Tu negocio está suspendido.", body: "Escríbenos desde Atención al cliente para revisarlo." };
  }
  if (sub.status === "PENDING_PAYMENT") {
    return {
      title: `Completa el pago de tu plan ${sub.plan.name}.`,
      body: "Cuando aprobemos tu pago configuras tu tienda y accedes a todo el panel.",
    };
  }
  return {
    title: sub.plan.isTrial ? "Tu prueba gratuita terminó." : `Tu plan ${sub.plan.name} venció.`,
    body: "Renueva o elige un plan para volver a usar tu tienda. Tus datos siguen guardados.",
  };
}
