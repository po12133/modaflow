import type { ReactNode } from "react";
import { ExternalLink, MapPin, Navigation, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/common/whatsapp-icon";
import { whatsappLink } from "@/lib/catalog";
import type { PublicStore } from "@/types/catalog";

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-sm">
      <span className="mt-0.5 shrink-0 text-muted-foreground">{icon}</span>
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

export function StoreContact({ store }: { store: PublicStore }) {
  const place = [store.address, store.city].filter(Boolean).join(", ");
  return (
    <>
      <ul className="grid gap-2.5 rounded-2xl bg-[var(--brand-soft)] p-4">
        <Row icon={<Phone className="size-4" aria-hidden="true" />}>
          <a href={`tel:${store.whatsapp}`} className="font-semibold">
            {store.whatsapp}
          </a>
        </Row>
        {place && <Row icon={<MapPin className="size-4" aria-hidden="true" />}>{place}</Row>}
        {store.locationUrl && (
          <Row icon={<Navigation className="size-4" aria-hidden="true" />}>
            <a
              href={store.locationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
            >
              Ver ubicación en el mapa <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </Row>
        )}
      </ul>
      <a
        href={whatsappLink(store.whatsapp, `Hola ${store.name}, quiero hacer una consulta.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#1fa855] font-bold text-white"
      >
        <WhatsAppIcon /> Escribir por WhatsApp
      </a>
    </>
  );
}
