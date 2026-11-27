import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/legal-page";
import { SiteShell } from "@/components/site/site-shell";
import { SECURITY_POLICY } from "@/config/legal/security";

export const metadata: Metadata = pageMetadata("Privacidad y seguridad", "Cómo ModaFlow protege y usa la información de tu negocio.", "/seguridad");

export default function SecurityPage() {
  return (
    <SiteShell>
      <LegalPage doc={SECURITY_POLICY} />
    </SiteShell>
  );
}
