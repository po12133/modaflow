"use client";

import { WhatsAppIcon } from "@/components/common/whatsapp-icon";
import { ShareButton } from "@/components/common/share-button";
import { productInquiry, whatsappLink } from "@/lib/catalog";
import { absoluteUrl } from "@/services/web-share";

const ROUND = "grid size-9 place-items-center rounded-full shadow-md backdrop-blur";

interface Props {
  path: string;
  productName: string;
  storeName: string;
  whatsapp: string;
}

export function ProductQuickActions({ path, productName, storeName, whatsapp }: Props) {
  return (
    <div className="absolute top-2 right-2 z-10 grid gap-1.5">
      <ShareButton title={productName} text={`${productName} · ${storeName}`} path={path} iconOnly className={`${ROUND} bg-white/90 text-ink-2`} />
      <button
        type="button"
        aria-label={`Consultar ${productName} por WhatsApp`}
        title="Consultar por WhatsApp"
        onClick={() => window.open(whatsappLink(whatsapp, productInquiry(storeName, productName, absoluteUrl(path))), "_blank", "noopener,noreferrer")}
        className={`${ROUND} bg-[#1fa855] text-white`}
      >
        <WhatsAppIcon className="size-4" />
      </button>
    </div>
  );
}
