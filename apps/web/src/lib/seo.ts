import type { Metadata } from "next";

export const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "ModaFlow" };

/** Title, description and canonical path for a public page, also used when the link is shared. */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const shared = { title: `${title} · ModaFlow`, description };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...shared, url: path, images: [SHARE_IMAGE] },
    twitter: { ...shared, card: "summary_large_image", images: [SHARE_IMAGE.url] },
  };
}
