import { cn } from "@modaflow/ui/lib/utils";
import { EMAIL_STATUS } from "@/config/emails";
import type { EmailLogStatus } from "@/types/emails";

export function EmailStatusBadge({ status }: { status: EmailLogStatus }) {
  const s = EMAIL_STATUS[status];
  return <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", s.tone)}>{s.label}</span>;
}
