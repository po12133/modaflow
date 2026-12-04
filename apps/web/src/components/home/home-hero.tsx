import Link from "next/link";
import { Suspense } from "react";
import { Camera, ChartColumn, ShoppingBag } from "lucide-react";
import { Button } from "@modaflow/ui/components/ui/button";
import { DemoSignIn } from "@/components/auth/demo-sign-in";
import { getDemoAvailable } from "@/lib/dal";
import { accountLink } from "./account-nav";

const STEPS = [
  { icon: Camera, title: "Registra tus prendas", text: "Con fotos y ayuda de la IA, sin cuaderno." },
  { icon: ShoppingBag, title: "Vende y controla tu stock", text: "El inventario se actualiza solo con cada venta." },
  { icon: ChartColumn, title: "Mira cómo va tu negocio", text: "Reportes claros desde tu celular." },
];

const primary = "h-12 bg-brand-gradient px-6 text-base";

function GuestCta() {
  return (
    <Button asChild size="lg" className={primary}>
      <Link href="/registro">Crear mi tienda gratis</Link>
    </Button>
  );
}

async function MainCta() {
  const link = await accountLink();
  if (!link) return <GuestCta />;
  return (
    <Button asChild size="lg" className={primary}>
      <Link href={link.href}>{link.label}</Link>
    </Button>
  );
}

async function DemoCta() {
  return (await getDemoAvailable()) ? <DemoSignIn label="Probar la demo" className="h-12 px-6 text-base sm:w-auto" /> : null;
}

export function HomeHero() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-10 text-center sm:pt-20">
        <p className="text-xs font-extrabold tracking-[0.14em] text-primary uppercase">Para tiendas de ropa en Bolivia</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-6xl">
          Gestiona tu tienda de ropa <span className="text-brand-gradient">desde tu celular</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
          Inventario, ventas y reportes en un solo lugar. Empieza con 14 días gratis, sin tarjeta.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Suspense fallback={<GuestCta />}>
            <MainCta />
          </Suspense>
          <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
            <Link href="#planes">Ver planes</Link>
          </Button>
          <Suspense fallback={null}>
            <DemoCta />
          </Suspense>
        </div>
      </section>

      <section aria-label="Cómo funciona" className="mx-auto grid max-w-6xl gap-3 px-4 pb-14 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-sm">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-bold">{title}</h2>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
