"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackSiteVisitAction } from "@/actions/site-visits";
import { externalReferrer, utmSourceOf } from "@/lib/catalog-visitor";
import { visitorId } from "./visitor-id";

export function SiteTracker() {
  const pathname = usePathname();
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (sent.current === pathname) return;
    sent.current = pathname;
    void trackSiteVisitAction({
      path: pathname,
      visitorId: visitorId(),
      referrer: externalReferrer(document.referrer, location.hostname),
      utmSource: utmSourceOf(location.search),
    });
  }, [pathname]);

  return null;
}
