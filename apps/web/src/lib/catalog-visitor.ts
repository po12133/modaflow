export type CatalogEventType = "PAGE_VIEW" | "PRODUCT_VIEW" | "ADD_TO_CART" | "WHATSAPP_CLICK";

export interface CatalogEventInput {
  type: CatalogEventType;
  productSlug?: string;
}

/** A product page is a product view; any other catalog page is a page view. */
export function eventForPath(pathname: string, slug: string): CatalogEventInput {
  const match = new RegExp(`^/${slug}/producto/([a-z0-9-]+)/?$`).exec(pathname);
  return match ? { type: "PRODUCT_VIEW", productSlug: match[1] } : { type: "PAGE_VIEW" };
}

export function productSlugOf(pathname: string, slug: string): string | undefined {
  return eventForPath(pathname, slug).productSlug;
}

/** Only referrers from other sites tell where the visitor came from. */
export function externalReferrer(referrer: string, ownHost: string): string | undefined {
  try {
    const url = new URL(referrer);
    return url.hostname === ownHost ? undefined : url.origin;
  } catch {
    return undefined;
  }
}

export function utmSourceOf(search: string): string | undefined {
  return new URLSearchParams(search).get("utm_source")?.slice(0, 60) || undefined;
}

export function isWhatsappHref(href: string | null): boolean {
  return Boolean(href && /(^https?:\/\/)?(wa\.me|api\.whatsapp\.com|(web\.)?whatsapp\.com)\//i.test(href));
}
