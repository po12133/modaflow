import Link from "next/link";
import { Button } from "@modaflow/ui/components/ui/button";
import { getMe, homeFor } from "@/lib/dal";

export function GuestNav() {
  return (
    <>
      <Button asChild variant="ghost" size="lg" className="h-10">
        <Link href="/login">Ingresar</Link>
      </Button>
      <Button asChild size="lg" className="hidden h-10 sm:inline-flex">
        <Link href="/registro">Crear cuenta</Link>
      </Button>
    </>
  );
}

export async function AccountNav() {
  const me = await getMe().catch(() => null);
  if (!me) return <GuestNav />;
  const label = me.needsOnboarding || !me.user.emailVerified ? "Continuar registro" : "Ir a mi tienda";
  return (
    <Button asChild size="lg" className="h-10">
      <Link href={homeFor(me)}>{label}</Link>
    </Button>
  );
}
