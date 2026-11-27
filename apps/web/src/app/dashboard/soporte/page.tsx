import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/common";
import { ContactDetails } from "@/components/site/contact-details";
import { SupportForm } from "@/components/support/support-form";
import { SupportMessages } from "@/components/support/support-messages";
import { getContactInfo, getSupportMessages } from "@/services/contact";

export const metadata: Metadata = { title: "Atención al cliente" };

export const instant = false;

export default async function SupportPage() {
  const [messages, info] = await Promise.all([getSupportMessages(), getContactInfo()]);
  return (
    <div className="grid max-w-4xl gap-4">
      <PageHeader title="Atención al cliente" description="Escríbenos si tienes un problema o una duda; te responderemos a tu correo." />
      <div className="grid gap-4 lg:grid-cols-[1fr_300px] lg:items-start">
        <section aria-label="Nuevo mensaje" className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
          <SupportForm />
        </section>
        <aside className="grid gap-2 rounded-2xl bg-secondary/60 p-4">
          <h2 className="font-extrabold">Otros medios</h2>
          <ContactDetails info={info} />
          {!info.email && !info.whatsapp && <p className="text-sm text-muted-foreground">Usa el formulario para escribirnos.</p>}
        </aside>
      </div>
      <section aria-labelledby="support-history" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <h2 id="support-history" className="font-extrabold">
          Tus mensajes
        </h2>
        <SupportMessages messages={messages} />
      </section>
    </div>
  );
}
