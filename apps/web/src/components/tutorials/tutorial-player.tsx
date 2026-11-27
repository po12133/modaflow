"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import type { Tutorial } from "@/types/tutorials";
import { cn } from "@modaflow/ui/lib/utils";
import { MockScreen } from "./mock-screen";

export function TutorialPlayer({ tutorial }: { tutorial: Tutorial }) {
  const [index, setIndex] = useState(0);
  const step = tutorial.steps[index];
  const last = index === tutorial.steps.length - 1;

  return (
    <div className="grid gap-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-center lg:gap-8">
      <MockScreen key={index} step={step} />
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
          <button
            type="button"
            onClick={() => setIndex((i) => i - 1)}
            disabled={index === 0}
            className="inline-flex h-11 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold disabled:opacity-40"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Anterior
          </button>
          {last ? (
            <Link href={tutorial.href} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white">
              <Check className="size-4" aria-hidden="true" /> Hacerlo ahora
            </Link>
          ) : (
            <button type="button" onClick={() => setIndex((i) => i + 1)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white">
              Siguiente <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
