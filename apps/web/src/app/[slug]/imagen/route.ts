import { siteOrigin } from "@/services/site";
import { getPublicStore } from "@/services/storefront";

/** Share image of a catalog: its cover, else its logo, else the ModaFlow image. */
export async function GET(_request: Request, { params }: RouteContext<"/[slug]/imagen">) {
  const { slug } = await params;
  const [store, origin] = await Promise.all([getPublicStore(slug), siteOrigin()]);
  const location = store?.coverUrl ?? store?.logoUrl ?? `${origin}/opengraph-image`;
  return new Response(null, { status: 302, headers: { location, "cache-control": "public, max-age=300" } });
}
