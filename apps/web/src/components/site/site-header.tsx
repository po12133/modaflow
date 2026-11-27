import { Suspense } from "react";
import { Brand } from "@modaflow/ui/components/brand";
import { AccountNav, GuestNav } from "@/components/home/account-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Brand />
        <nav aria-label="Cuenta" className="ml-auto flex items-center gap-2">
          <Suspense fallback={<GuestNav />}>
            <AccountNav />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
