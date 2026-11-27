import { Brand } from "@modaflow/ui/components/brand";
import { LogoutButton, StoreAvatar } from "@/components/dashboard/common";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { UsageMeter } from "@/components/dashboard/usage-meter";
import type { DashboardContext } from "@/lib/dal";

export function DashboardSidebar({ store, subscription }: Pick<DashboardContext, "store" | "subscription">) {
  const { limits } = subscription;
  return (
    <aside className="sticky top-0 hidden h-dvh print:hidden flex-col gap-4 overflow-y-auto border-r bg-white px-3 py-4 lg:flex">
      <Brand href="/dashboard" className="px-2" />
      <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-2.5">
        <StoreAvatar name={store.name} color={store.primaryColor} />
        <div className="min-w-0">
          <p className="truncate font-bold">{store.name}</p>
          <p className="truncate text-xs text-muted-foreground">Panel de la tienda</p>
        </div>
      </div>
      <SidebarNav />
      <div className="mt-auto grid gap-3 border-t pt-4">
        <div className="grid gap-3 px-1">
          <UsageMeter label="Productos" used={limits.products.used} limit={limits.products.limit} />
          <UsageMeter label="Análisis con IA" used={limits.aiAnalyses.used} limit={limits.aiAnalyses.limit} />
        </div>
        <LogoutButton />
      </div>
    </aside>
  );
}
