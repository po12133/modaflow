import { EMAIL_GROUP_LABELS } from "@/config/emails";
import type { EmailGroup, EmailKindsView } from "@/types/emails";
import { EmailKindToggle } from "./email-kind-toggle";

const GROUPS = Object.keys(EMAIL_GROUP_LABELS) as EmailGroup[];

export function EmailKindsPanel({ view, canEdit }: { view: EmailKindsView; canEdit: boolean }) {
  return (
    <section className="grid gap-3">
      {!view.emailConfigured && (
        <p role="alert" className="rounded-xl bg-amber/15 px-3 py-2.5 text-sm font-semibold text-[#7a4f00]">
          El envío de correos no está configurado (Configuración → Integraciones → Correo). Nada se envía hasta configurarlo; quienes se registren con correo no
          recibirán su código.
        </p>
      )}
      <div className="grid gap-3 lg:grid-cols-3">
        {GROUPS.map((g) => (
          <div key={g} className="grid content-start gap-2 rounded-2xl border bg-card p-4 shadow-sm">
            <b>{EMAIL_GROUP_LABELS[g]}</b>
            <ul className="divide-y text-sm">
              {view.items
                .filter((k) => k.group === g)
                .map((k) => (
                  <li key={k.kind} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0">
                      <span className="block font-semibold">{k.label}</span>
                      <span className="block text-xs text-muted-foreground">
                        {k.sent} enviados{k.failed ? ` · ${k.failed} fallidos` : ""} en {view.statsDays} días
                      </span>
                    </span>
                    <EmailKindToggle kind={k.kind} enabled={k.enabled} required={k.required} disabled={!canEdit} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
