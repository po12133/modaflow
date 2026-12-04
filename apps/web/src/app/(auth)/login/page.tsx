import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck } from "lucide-react";
import { AuthHeader } from "@modaflow/ui/components/auth-card";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { DemoSignIn } from "@/components/auth/demo-sign-in";
import { GoogleNoticeMessage, GoogleSignIn } from "@/components/auth/google-sign-in";
import { LoginForm } from "@/components/auth/login-form";
import { getDemoAvailable, getGoogleEnabled } from "@/lib/dal";

export const metadata: Metadata = { title: "Iniciar sesión" };

async function ResetNotice({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const params = await searchParams;
  if (params.google) return <GoogleNoticeMessage notice={params.google} />;
  if (params.demo === "no")
    return (
      <p role="alert" className="mb-4 rounded-xl bg-destructive/10 px-3 py-2.5 text-sm font-semibold text-destructive">
        La demo no está disponible en este momento.
      </p>
    );
  if (params.restablecida !== "1") return null;
  return (
    <p role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2.5 text-sm font-semibold text-success-foreground">
      <CircleCheck className="size-4" aria-hidden="true" />
      Contraseña actualizada. Ya puedes iniciar sesión.
    </p>
  );
}

async function DemoButton() {
  return (await getDemoAvailable()) ? <DemoSignIn label="Probar la demo sin registrarme" className="mt-3" /> : null;
}

async function GoogleButton({ label }: { label: string }) {
  return (await getGoogleEnabled()) ? <GoogleSignIn label={label} /> : null;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <AuthHeader title="Hola de nuevo" description="Ingresa para administrar tu tienda." />
      <Suspense fallback={null}>
        <ResetNotice searchParams={searchParams} />
      </Suspense>
      <LoginForm />
      <Suspense fallback={null}>
        <GoogleButton label="Continuar con Google" />
      </Suspense>
      <Suspense fallback={null}>
        <DemoButton />
      </Suspense>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registro" className="font-bold text-primary hover:underline">
          Crea tu cuenta gratis
        </Link>
      </p>
    </>
  );
}
