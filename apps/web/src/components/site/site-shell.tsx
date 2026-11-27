import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteTracker } from "@/components/tracking/site-tracker";
import { SiteHeader } from "./site-header";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <SiteTracker />
    </div>
  );
}
