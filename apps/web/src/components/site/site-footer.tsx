import Link from "next/link";
import { Suspense } from "react";
import { BrandLogo } from "@modaflow/ui/components/brand";
import { BRAND_ASSETS, BRAND_NAME, BRAND_SLOGAN } from "@modaflow/ui/config/brand";
import { COMPANY, SITE_LINKS } from "@/config/site";
import { getContactInfo } from "@/services/contact";
import { ContactDetails } from "./contact-details";

async function FooterContact() {
  const info = await getContactInfo();
  return <ContactDetails info={info} />;
}

async function Copyright() {
  await getContactInfo();
  return <>© {new Date().getFullYear()} </>;
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-3">
          <BrandLogo asset={BRAND_ASSETS.horizontal} className="w-[190px]" />
          <p className="text-sm text-muted-foreground">{BRAND_SLOGAN} Precios en bolivianos, sujetos a los términos y condiciones del servicio.</p>
        </div>
        <nav aria-label="Enlaces del sitio" className="grid content-start gap-2 text-sm">
          <h2 className="font-extrabold">Enlaces</h2>
          {SITE_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-muted-foreground hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="grid content-start gap-2 text-sm text-muted-foreground">
          <h2 className="font-extrabold text-foreground">Contacto</h2>
          <Suspense fallback={null}>
            <FooterContact />
          </Suspense>
          <Link href="/contacto" className="font-bold text-primary">
            Escríbenos
          </Link>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-4 text-xs text-muted-foreground">
          <p>
            <Suspense fallback="© ">
              <Copyright />
            </Suspense>
            {BRAND_NAME}. Todos los derechos reservados.
          </p>
          <p>
            {BRAND_NAME} es un producto de {COMPANY.owner}, desarrollado por {COMPANY.developer}.
          </p>
        </div>
      </div>
    </footer>
  );
}
