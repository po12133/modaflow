import { Pointer } from "lucide-react";
import type { ReactNode } from "react";
import type { TutorialStep } from "@/types/tutorials";
import { MockBlockView } from "./mock-block";

export function MockScreen({ step, children }: { step: TutorialStep; children?: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[17rem] rounded-[2rem] border-[6px] border-night bg-night shadow-[0_24px_50px_-24px_rgba(27,31,59,0.7)]">
      {children && (
        <div
          className="absolute inset-x-0 bottom-8 z-10 flex justify-center motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:fill-mode-both motion-safe:duration-500"
          style={{ animationDelay: `${step.blocks.length * 120 + 300}ms` }}
        >
          {children}
        </div>
      )}
      <div aria-hidden="true" className="overflow-hidden rounded-[1.6rem] bg-background">
        <div className="flex items-center justify-between border-b bg-white px-3 py-2">
          <span className="truncate text-xs font-extrabold">{step.screen}</span>
          <span className="size-2 rounded-full bg-primary" />
        </div>
        <div className="grid min-h-72 content-start gap-2 p-3">
          {step.blocks.map((block, i) => (
            <div
              key={`${step.screen}-${i}`}
              className="relative motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both motion-safe:duration-500"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <MockBlockView block={block} />
              {step.tap === i && (
                <span className="pointer-events-none absolute right-3 bottom-0 translate-y-1/3">
                  <span className="absolute -top-1 -left-1 size-7 rounded-full bg-primary/40 motion-safe:animate-ping" />
                  <Pointer className="relative size-7 fill-white text-night drop-shadow motion-safe:animate-bounce" />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
