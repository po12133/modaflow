import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoreContact } from "@/components/storefront/store-info/store-contact";
import { StoreLogo } from "@/components/storefront/layout/store-header";
import { getPublicStore } from "@/services/storefront";

export async function generateMetadata({ params }: PageProps<"/[slug]/info">): Promise<Metadata> {
  const { slug } = await params;
  return { title: "Información de la tienda", alternates: { canonical: `/${slug}/info` } };
}

export const instant = false;

export default async function StoreInfoPage({ params }: PageProps<"/[slug]/info">) {
  const { slug } = await params;
  const store = await getPublicStore(slug);
  if (!store) notFound();
  return (
    <section className="mx-auto grid w-full max-w-xl overflow-hidden rounded-3xl border bg-white">
      <div className="relative h-36 bg-[linear-gradient(120deg,var(--brand),var(--brand-2))] sm:h-44">
        {store.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL
          <img src={store.coverUrl} alt={`Portada de ${store.name}`} className="size-full object-cover" />
        )}
      </div>
      <div className="grid gap-4 p-5 pt-0">
        <div className="-mt-10 flex items-end gap-3">
          <StoreLogo store={store} className="size-20 border-4 border-white text-lg shadow-sm" />
          <h1 className="pb-1 text-2xl font-extrabold tracking-tight">{store.name}</h1>
        </div>
        {store.description && <p className="text-sm leading-relaxed text-ink-2">{store.description}</p>}
        <StoreContact store={store} />
        <p className="text-xs text-muted-foreground">Las compras se coordinan directamente con la tienda por WhatsApp.</p>
      </div>
    </section>
  );
}
