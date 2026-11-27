import { CircleCheck } from "lucide-react";

export function SuccessNotice({ text }: { text: string }) {
  return (
    <p role="status" className="flex items-center gap-2 rounded-2xl bg-success/10 px-4 py-3 text-sm font-semibold text-success-foreground">
      <CircleCheck className="size-5" aria-hidden="true" />
      {text}
    </p>
  );
}
