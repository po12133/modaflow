import type { Metadata } from "next";
import { DemoControls } from "@/components/demo/demo-controls";
import { DemoSteps } from "@/components/demo/demo-steps";
import { DemoSummary } from "@/components/demo/demo-summary";
import { getMe } from "@/lib/dal";
import { getDemo } from "@/services/demo";

export const metadata: Metadata = { title: "Cuenta demo" };

export const instant = false;

export default async function DemoPage() {
  const [me, { demo }] = await Promise.all([getMe(), getDemo()]);
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">Cuenta demo</h1>
        <p className="text-sm text-muted-foreground">Tienda compartida para que cualquiera pruebe ModaFlow sin registrarse. No cuenta en las métricas.</p>
      </header>
      {demo && <DemoSummary demo={demo} />}
      {demo && me?.role === "SUPERADMIN" && <DemoControls demo={demo} />}
      <DemoSteps />
    </div>
  );
}
