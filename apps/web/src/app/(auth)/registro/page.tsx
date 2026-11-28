import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeader } from "@modaflow/ui/components/auth-card";
import { Suspense } from "react";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { RegisterForm } from "@/components/auth/register-form";
import { RegisterIntro, TRIAL_INTRO } from "@/components/auth/register-intro";
import { SiteTracker } from "@/components/tracking/site-tracker";
import { getGoogleEnabled } from "@/lib/dal";

export const metadata: Metadata = { title: "Crear cuenta" };

async function GoogleButton() {
  return (await getGoogleEnabled()) ? <GoogleSignIn label="Registrarme con Google" /> : null;
}

export default function RegisterPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <SiteTracker />
      <Suspense fallback={<AuthHeader title="Crea tu cuenta" description={TRIAL_INTRO} />}>
        <RegisterIntro />
      </Suspense>
      <RegisterForm />
      <Suspense fallback={null}>
        <GoogleButton />
      </Suspense>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Inicia sesión
        </Link>
      </p>
    </>
  );
}
