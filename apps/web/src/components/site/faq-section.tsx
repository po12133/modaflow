import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/config/faq";

export function FaqSection() {
  return (
    <section id="preguntas" aria-labelledby="preguntas-title" className="scroll-mt-20 py-14">
      <div className="mx-auto grid max-w-3xl gap-6 px-4">
        <div className="grid gap-2 text-center">
          <h2 id="preguntas-title" className="text-3xl font-extrabold tracking-tight">
            Preguntas frecuentes
          </h2>
          <p className="text-muted-foreground">Lo que más nos preguntan antes de empezar.</p>
        </div>
        <div className="grid gap-2">
          {FAQS.map((f) => (
            <details key={f.question} className="group rounded-2xl border bg-card px-4 shadow-sm open:pb-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 font-bold [&::-webkit-details-marker]:hidden">
                {f.question}
                <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="text-sm text-ink-2">{f.answer}</p>
            </details>
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground">
          ¿Tienes otra pregunta?{" "}
          <Link href="/contacto" className="font-bold text-primary">
            Escríbenos
          </Link>
        </p>
      </div>
    </section>
  );
}
