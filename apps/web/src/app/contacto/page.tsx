import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { ContactDetails } from "@/components/site/contact-details";
import { ContactForm } from "@/components/site/contact-form";
import { SiteShell } from "@/components/site/site-shell";
import { getContactInfo } from "@/services/contact";

export const metadata: Metadata = pageMetadata("Contáctanos", "Escríbenos para resolver tus dudas sobre ModaFlow.", "/contacto");

async function Details() {
  const info = await getContactInfo();
  return <ContactDetails info={info} className="text-base" />;
}

export default function ContactPage() {
  return (
    <SiteShell>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-[1fr_320px]">
        <section className="grid content-start gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <h1 className="text-3xl font-extrabold tracking-tight">Contáctanos</h1>
          <p className="text-muted-foreground">Cuéntanos qué necesitas y te responderemos por correo lo antes posible.</p>
          <ContactForm />
        </section>
        <aside className="grid content-start gap-3 rounded-2xl bg-secondary/60 p-5">
          <h2 className="font-extrabold">Datos de contacto</h2>
          <Suspense fallback={null}>
            <Details />
          </Suspense>
          <p className="text-sm text-muted-foreground">
            Atendemos de lunes a sábado. Si ya tienes una cuenta, también puedes escribirnos desde Atención al cliente.
          </p>
        </aside>
      </div>
    </SiteShell>
  );
}
