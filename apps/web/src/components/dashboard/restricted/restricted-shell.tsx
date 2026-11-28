import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Brand } from "@modaflow/ui/components/brand";
import { LogoutButton } from "@/components/dashboard/common";
import type { AccountContext } from "@/lib/dal";
import { RestrictedNav } from "./restricted-nav";
import { restrictedNotice } from "./restricted-notice";

export function RestrictedShell({ ctx, children }: { ctx: AccountContext; children: ReactNode }) {
  const notice = restrictedNotice(ctx.subscription);
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <Brand />
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden truncate text-sm font-semibold text-muted-foreground sm:block">{ctx.me.membership.tenantName}</span>
            <LogoutButton className="w-auto" />
          </div>
        </div>
      </header>
      <div role="status" className="border-b bg-[#fff7e6] text-[#7a4f00]">
        <p className="mx-auto flex max-w-5xl items-start gap-2 px-4 py-2.5 text-sm lg:px-6">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>{notice.title}</strong> {notice.body}
          </span>
        </p>
      </div>
      <main className="mx-auto grid w-full max-w-5xl gap-5 px-4 pt-4 pb-16 lg:px-6">
        <RestrictedNav access={ctx.access} />
        {children}
      </main>
    </div>
  );
}
