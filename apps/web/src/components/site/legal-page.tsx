import Link from "next/link";
import { LEGAL_UPDATED_ON } from "@/config/site";
import type { LegalDocument } from "@/config/legal/types";

export function LegalPage({ doc }: { doc: LegalDocument }) {
  return (
    <article className="mx-auto grid max-w-3xl gap-6 px-4 py-12">
      <header className="grid gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{doc.title}</h1>
        <p className="text-sm text-muted-foreground">Última actualización: {LEGAL_UPDATED_ON}</p>
        <p className="text-ink-2">{doc.intro}</p>
      </header>
      {doc.sections.map((s) => (
        <section key={s.title} className="grid gap-2">
          <h2 className="text-lg font-extrabold">{s.title}</h2>
          {s.paragraphs.map((p) => (
            <p key={p} className="text-sm leading-relaxed text-ink-2">
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="rounded-2xl bg-secondary/60 p-4 text-sm">
        ¿Tienes dudas sobre este documento?{" "}
        <Link href="/contacto" className="font-bold text-primary">
          Escríbenos
        </Link>
        .
      </p>
    </article>
  );
}
