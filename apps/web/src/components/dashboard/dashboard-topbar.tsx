import Link from "next/link";
import { BackButton } from "@/components/dashboard/back-button";
import { StoreAvatar } from "@/components/dashboard/common";
import { MoreButton } from "@/components/dashboard/more-button";
import { NotificationBell } from "@/components/notifications/notification-bell";
import type { DashboardContext } from "@/lib/dal";
import { initials, ROLE_LABELS, STATUS_LABELS } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";

export function DashboardTopbar({ me, store, subscription }: DashboardContext) {
  return (
    <header className="sticky top-0 z-30 flex print:hidden items-center gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur lg:px-6">
      <BackButton />
      <Link href="/dashboard" aria-label="Ir al inicio" className="flex min-w-0 items-center gap-2.5 rounded-xl lg:hidden">
        <StoreAvatar name={store.name} color={store.primaryColor} className="size-9" />
        <div className="min-w-0">
          <p className="truncate text-[0.95rem] leading-tight font-extrabold">{store.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            Plan {subscription.plan.name} · {STATUS_LABELS[subscription.status]}
          </p>
        </div>
      </Link>
      <span
        className={cn(
          "ml-auto hidden rounded-full px-2.5 py-1 text-xs font-bold lg:inline-flex",
          subscription.isOperational ? "bg-secondary text-violet-strong" : "bg-destructive/10 text-destructive",
        )}
      >
        Plan {subscription.plan.name} · {STATUS_LABELS[subscription.status]}
      </span>
      <Link
        href="/dashboard/cuenta"
        className="hidden shrink-0 items-center gap-2.5 rounded-xl p-1 hover:bg-white lg:flex"
        aria-label={`Mi cuenta: ${me.user.name}`}
      >
        <span className="grid size-9 place-items-center rounded-full bg-brand-gradient text-xs font-extrabold text-white">{initials(me.user.name)}</span>
        <span className="hidden min-w-0 text-left lg:block">
          <span className="block max-w-40 truncate text-sm font-bold">{me.user.name}</span>
          <span className="block text-xs text-muted-foreground">{ROLE_LABELS[me.membership.role]}</span>
        </span>
      </Link>
      <div className="ml-auto flex items-center gap-2 lg:ml-0">
        <NotificationBell />
        <MoreButton />
      </div>
    </header>
  );
}
