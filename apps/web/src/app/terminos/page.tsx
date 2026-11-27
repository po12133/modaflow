import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { SiteShell } from "@/components/site/site-shell";
import { TERMS } from "@/config/legal/terms";

export const metadata: Metadata = { title: "Términos y condiciones", description: "Condiciones de uso de ModaFlow." };

export default function TermsPage() {
  return (
    <SiteShell>
      <LegalPage doc={TERMS} />
    </SiteShell>
  );
}
