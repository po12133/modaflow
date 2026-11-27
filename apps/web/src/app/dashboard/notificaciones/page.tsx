import type { Metadata } from "next";
import { NotificationFeed } from "@/components/notifications/notification-feed";
import { PageHeader } from "@/components/dashboard/common";
import { Pagination } from "@modaflow/ui/components/pagination";
import { searchParam as one } from "@modaflow/ui/lib/search-params";
import { getNotifications } from "@/services/billing";
import { getPushConfig } from "@/services/push";
import { PushToggle } from "@/components/notifications/push-toggle";

export const metadata: Metadata = { title: "Notificaciones" };

export const instant = false;

export default async function NotificationsPage({ searchParams }: PageProps<"/dashboard/notificaciones">) {
  const sp = await searchParams;
  const [data, pushConfig] = await Promise.all([getNotifications(Math.max(1, Number(one(sp.page)) || 1)), getPushConfig()]);
  return (
    <div className="grid gap-4">
      <PageHeader title="Notificaciones" description={data.unread ? `${data.unread} sin leer` : "Estás al día."} />
      {pushConfig && <PushToggle config={pushConfig} />}
      <NotificationFeed key={`${data.page}-${data.total}-${data.unread}`} initial={data} />
      <Pagination basePath="/dashboard/notificaciones" params={{}} page={data.page} totalPages={data.totalPages} total={data.total} noun="notificaciones" />
    </div>
  );
}
