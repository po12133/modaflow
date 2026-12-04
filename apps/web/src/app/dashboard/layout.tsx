import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BottomNav } from "@/components/dashboard/bottom-nav";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { DemoStrip } from "@/components/dashboard/demo-strip";
import { RestrictedShell } from "@/components/dashboard/restricted/restricted-shell";
import { SubscriptionStrip } from "@/components/dashboard/subscription-strip";
import { PATHNAME_HEADER } from "@/config/panel";
import { getAccountContext, getDashboardContext } from "@/lib/dal";
import { pathAllowed, restrictedHome } from "@/lib/panel-access";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · ModaFlow" }, robots: { index: false } };

// Every panel route reads the session: let it render on the server per request.
export const instant = false;

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const [ctx, requested] = await Promise.all([getAccountContext(), headers()]);
  if (ctx.access === "SETUP") redirect("/onboarding");
  if (ctx.access !== "FULL") {
    if (!pathAllowed(ctx.access, requested.get(PATHNAME_HEADER) ?? "/dashboard")) redirect(restrictedHome(ctx.access));
    return <RestrictedShell ctx={ctx}>{children}</RestrictedShell>;
  }
  const { me, store, subscription } = await getDashboardContext();

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[256px_minmax(0,1fr)] print:block print:bg-white">
      <DashboardSidebar store={store} subscription={subscription} />

      <div className="flex min-w-0 flex-col">
        <DashboardTopbar me={me} store={store} subscription={subscription} />

        <div className="print:hidden">
          <DemoStrip mode={me.membership?.demoMode ?? null} />
          <SubscriptionStrip subscription={subscription} />
        </div>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-28 lg:px-6 lg:pb-10 print:max-w-none print:p-0">{children}</main>
      </div>

      <BottomNav />
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[256px_minmax(0,1fr)]" aria-busy="true">
      <div className="hidden border-r bg-white lg:block" />
      <div className="grid content-start gap-4 p-4 lg:p-6">
        <span className="sr-only">Cargando tu panel…</span>
        <div className="h-10 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-32 animate-pulse rounded-2xl bg-muted" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-28 animate-pulse rounded-2xl bg-muted" />
          <div className="h-28 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
