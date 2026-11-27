import { Camera, Info, QrCode } from "lucide-react";
import type { MockBlock } from "@/types/tutorials";
import { cn } from "@modaflow/ui/lib/utils";

const BUTTON_TONES = {
  primary: "bg-brand-gradient text-white",
  dark: "bg-gradient-to-br from-night to-violet-strong text-white",
  outline: "border bg-white text-ink-2",
};

export function MockBlockView({ block }: { block: MockBlock }) {
  switch (block.kind) {
    case "title":
      return (
        <div>
          <p className="text-base font-extrabold">{block.text}</p>
          {block.note && <p className="text-[0.7rem] text-muted-foreground">{block.note}</p>}
        </div>
      );
    case "button":
      return <div className={cn("rounded-xl px-3 py-2.5 text-center text-xs font-bold", BUTTON_TONES[block.tone ?? "outline"])}>{block.text}</div>;
    case "input":
      return (
        <div className="grid gap-0.5">
          <span className="text-[0.65rem] font-semibold text-ink-2">{block.label}</span>
          <span className="truncate rounded-lg border bg-white px-2.5 py-1.5 text-xs">{block.value ?? " "}</span>
        </div>
      );
    case "photo":
      return (
        <div
          className={cn(
            "grid h-16 place-items-center rounded-xl border-2 border-dashed text-[0.7rem] font-semibold",
            block.filled ? "border-transparent bg-gradient-to-br from-secondary to-pink/20 text-violet-strong" : "bg-white text-muted-foreground",
          )}
        >
          <span className="flex items-center gap-1.5">
            {block.label.includes("QR") ? <QrCode className="size-4" aria-hidden="true" /> : <Camera className="size-4" aria-hidden="true" />}
            {block.label}
          </span>
        </div>
      );
    case "chips":
      return (
        <div className="flex flex-wrap gap-1">
          {block.items.map((item, i) => (
            <span
              key={item}
              className={cn(
                "rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold",
                i === block.selected ? "border-foreground bg-foreground text-white" : "bg-white",
              )}
            >
              {item}
            </span>
          ))}
        </div>
      );
    case "row":
      return (
        <div className="flex items-center gap-2 rounded-xl border bg-white px-2.5 py-2">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-bold">{block.text}</span>
            {block.note && <span className="block truncate text-[0.65rem] text-muted-foreground">{block.note}</span>}
          </span>
          {block.badge && <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[0.6rem] font-bold text-violet-strong">{block.badge}</span>}
        </div>
      );
    case "total":
      return (
        <div className="flex items-center justify-between rounded-xl bg-secondary/60 px-2.5 py-2 text-xs">
          <span className="font-semibold">{block.label}</span>
          <b className="text-sm text-primary">{block.value}</b>
        </div>
      );
    case "notice":
      return (
        <p className="flex items-start gap-1.5 rounded-xl bg-amber/10 px-2.5 py-2 text-[0.7rem] font-semibold text-[#7a4f00]">
          <Info className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          {block.text}
        </p>
      );
  }
}
