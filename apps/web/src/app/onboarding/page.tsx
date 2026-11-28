import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Brand } from "@modaflow/ui/components/brand";
import { LogoutButton } from "@/components/dashboard/common";
import { OnboardingForm } from "@/components/store/onboarding-form";
import { cookies } from "next/headers";
import { OnboardingIntro } from "@/components/store/onboarding-intro";
import { CONTINUE_PURCHASE_PATH, PLAN_INTENT_COOKIE } from "@/config/plan-intent";
import { requireUser } from "@/lib/dal";
import { onboardingMode } from "@/lib/onboarding-mode";
import { getSubscription } from "@/services/billing";

export const metadata: Metadata = { title: "Configura tu tienda" };

// Per-request page (reads the session through the API).
export const instant = false;

async function OnboardingContent({ searchParams }: { searchParams: PageProps<"/onboarding">["searchParams"] }) {
  const [me, params, jar] = await Promise.all([requireUser(), searchParams, cookies()]);
  if (me.needsOnboarding && jar.has(PLAN_INTENT_COOKIE)) redirect(CONTINUE_PURCHASE_PATH);
  const sub = me.membership ? await getSubscription() : null;
  const mode = onboardingMode(me, sub?.status ?? null, params.prueba === "1");
  if (mode.kind === "REDIRECT") redirect(mode.to);
  const firstName = me.user.name.split(" ")[0];

  return (
    <>
      <header className="mb-6">
        <p className="text-sm font-bold tracking-widest text-primary uppercase">Paso final</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{firstName}, configura tu tienda</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">Con estos datos creamos tu tienda. Podrás cambiarlos cuando quieras.</p>
      </header>
      <OnboardingIntro paid={mode.kind === "PAID"} planName={sub?.plan.name ?? null} />
      <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        <OnboardingForm initialName={me.user.name.slice(0, 80)} />
      </div>
    </>
  );
}

export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <main className="min-h-dvh px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-8 flex items-center justify-between gap-3">
          <Brand />
          <LogoutButton className="w-auto" />
        </div>
        <Suspense fallback={<div className="h-[36rem] animate-pulse rounded-2xl bg-muted" />}>
          <OnboardingContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
