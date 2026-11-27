import { Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/common/whatsapp-icon";
import { whatsappLink } from "@/lib/contact-schemas";
import type { ContactInfo } from "@/types/contact";
import { cn } from "@modaflow/ui/lib/utils";

export function ContactDetails({ info, className }: { info: ContactInfo; className?: string }) {
  if (!info.email && !info.whatsapp) return null;
  return (
    <ul className={cn("grid gap-2 text-sm", className)}>
      {info.whatsapp && (
        <li>
          <a href={whatsappLink(info.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-primary">
            <WhatsAppIcon className="size-4" />
            WhatsApp {info.whatsapp}
          </a>
        </li>
      )}
      {info.email && (
        <li>
          <a href={`mailto:${info.email}`} className="inline-flex items-center gap-2 hover:text-primary">
            <Mail className="size-4" aria-hidden="true" />
            {info.email}
          </a>
        </li>
      )}
    </ul>
  );
}
