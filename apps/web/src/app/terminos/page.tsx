import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/legal-page";
import { SiteShell } from "@/components/site/site-shell";
import { TERMS } from "@/config/legal/terms";

export const metadata: Metadata = pageMetadata("Términos y condiciones", "Condiciones de uso de ModaFlow, el sistema para tiendas de ropa.", "/terminos");

export default function TermsPage() {
  return (
    <SiteShell>
      <LegalPage doc={TERMS} />
    </SiteShell>
  );
}
