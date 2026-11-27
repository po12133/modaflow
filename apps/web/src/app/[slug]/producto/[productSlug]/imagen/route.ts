import { siteOrigin } from "@/services/site";
import { getPublicProduct } from "@/services/storefront";

/** Share image of a product: its first photo, else the catalog's image (cover, logo or ModaFlow). */
export async function GET(_request: Request, { params }: RouteContext<"/[slug]/producto/[productSlug]/imagen">) {
  const { slug, productSlug } = await params;
  const [product, origin] = await Promise.all([getPublicProduct(slug, productSlug), siteOrigin()]);
  const location = product?.images[0]?.url ?? `${origin}/${slug}/imagen`;
  return new Response(null, { status: 302, headers: { location, "cache-control": "public, max-age=300" } });
}
