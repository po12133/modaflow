"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import type { Tutorial } from "@/types/tutorials";
import { cn } from "@modaflow/ui/lib/utils";
import { MockScreen } from "./mock-screen";

type Props = { tutorial: Tutorial; previous: Tutorial | null; next: Tutorial | null };

const OUTLINE = "inline-flex h-11 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold disabled:opacity-40";
const PRIMARY = "inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white";

const tutorialHref = (t: Tutorial) => `/dashboard/tutoriales/${t.slug}`;

export function TutorialPlayer({ tutorial, previous, next }: Props) {
  const [index, setIndex] = useState(0);
  const step = tutorial.steps[index];
  const first = index === 0;
  const last = index === tutorial.steps.length - 1;

  return (
    <div className="grid gap-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-center lg:gap-8">
      <MockScreen key={index} step={step}>
        {last && (
          <Link
            href={tutorial.href}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-gradient px-6 text-sm font-extrabold text-white shadow-lg"
          >
            <Check className="size-4" aria-hidden="true" /> Hacerlo ahora
          </Link>
        )}
      </MockScreen>
      <div className="grid content-start gap-4">
        <div aria-live="polite" className="grid gap-1">
          <p className="text-xs font-bold tracking-widest text-primary uppercase">
            Paso {index + 1} de {tutorial.steps.length}
          </p>
          <h2 className="text-xl font-extrabold tracking-tight">{step.title}</h2>
          <p className="text-sm text-muted-foreground sm:text-base">{step.text}</p>
        </div>
        <div className="flex gap-1.5" role="tablist" aria-label="Pasos">
          {tutorial.steps.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Paso ${i + 1}: ${s.title}`}
              onClick={() => setIndex(i)}
              className={cn("h-2 rounded-full transition-all", i === index ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30")}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {first && previous ? (
            <Link href={tutorialHref(previous)} className={OUTLINE}>
              <ArrowLeft className="size-4" aria-hidden="true" /> Tutorial anterior
            </Link>
          ) : (
            <button type="button" onClick={() => setIndex((i) => i - 1)} disabled={first} className={OUTLINE}>
              <ArrowLeft className="size-4" aria-hidden="true" /> Anterior
            </button>
          )}
          {!last ? (
            <button type="button" onClick={() => setIndex((i) => i + 1)} className={PRIMARY}>
              Siguiente <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <Link href={next ? tutorialHref(next) : "/dashboard/tutoriales"} className={PRIMARY}>
              {next ? "Siguiente tutorial" : "Ver todos los tutoriales"} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
