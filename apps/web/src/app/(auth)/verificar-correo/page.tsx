import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthHeader } from "@modaflow/ui/components/auth-card";
import { logoutAction } from "@/actions/auth";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { homeFor, requireSession } from "@/lib/dal";

export const metadata: Metadata = { title: "Verifica tu correo", robots: { index: false } };

export const instant = false;

async function VerifyContent() {
  const me = await requireSession();
  if (me.user.emailVerified) redirect(homeFor(me));
  return (
    <>
      <AuthHeader
        title="Verifica tu correo"
        description={
          <>
            Enviamos un código de 6 dígitos a <b className="text-foreground">{me.user.email}</b>. Ingrésalo para continuar; vence en 15 minutos.
          </>
        }
      />
      <VerifyEmailForm />
      <form action={logoutAction} className="mt-6 text-center text-sm text-muted-foreground">
        ¿No es tu correo?{" "}
        <button type="submit" className="font-bold text-primary hover:underline">
          Usar otra cuenta
        </button>
      </form>
    </>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-muted" />}>
      <VerifyContent />
    </Suspense>
  );
}
