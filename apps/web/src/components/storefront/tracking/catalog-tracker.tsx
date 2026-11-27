"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackCatalogEventAction } from "@/actions/catalog-events";
import { type CatalogEventInput, eventForPath, externalReferrer, isWhatsappHref, productSlugOf, utmSourceOf } from "@/lib/catalog-visitor";

const VISITOR_KEY = "mf_visitor";

function visitorId(): string {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function sendCatalogEvent(slug: string, event: CatalogEventInput, firstVisit = false) {
  void trackCatalogEventAction({
    slug,
    ...event,
    visitorId: visitorId(),
    ...(firstVisit ? { referrer: externalReferrer(document.referrer, location.hostname), utmSource: utmSourceOf(location.search) } : {}),
  });
}

export function CatalogTracker({ slug }: { slug: string }) {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    const firstVisit = lastPath.current === null;
    lastPath.current = pathname;
    sendCatalogEvent(slug, eventForPath(pathname, slug), firstVisit);
  }, [pathname, slug]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.("a");
      if (!isWhatsappHref(link?.getAttribute("href") ?? null)) return;
      sendCatalogEvent(slug, { type: "WHATSAPP_CLICK", productSlug: productSlugOf(location.pathname, slug) });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [slug]);

  return null;
}
