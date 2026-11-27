import { Suspense } from "react";
import { Brand, BrandLogo } from "@modaflow/ui/components/brand";
import { BRAND_ASSETS } from "@modaflow/ui/config/brand";
import { AccountNav, GuestNav } from "@/components/home/account-nav";
import { HomeHero } from "@/components/home/home-hero";
import { HomePlans } from "@/components/home/home-plans";

export default function Home() {
  return (
    <div className="min-h-dvh">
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

      <main>
        <HomeHero />
        <HomePlans />
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-sm text-muted-foreground">
          <BrandLogo asset={BRAND_ASSETS.horizontal} className="w-[200px]" />
          <p>Precios en bolivianos. Sujetos a las condiciones del servicio.</p>
        </div>
      </footer>
    </div>
  );
}
