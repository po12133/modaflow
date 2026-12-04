import type { DemoStatus } from "@/types/demo";

export function demoExportBlock(demo: DemoStatus | null, storage: boolean) {
  if (!storage) return { text: "Para exportar falta configurar el almacenamiento S3.", href: "/configuracion", link: "Ir a configuración" };
  if (!demo) return { text: "Para exportar, primero convierte una tienda en demo desde su detalle en Negocios.", href: "/negocios", link: "Ir a Negocios" };
  if (!demo.base) return { text: "Para exportar, guarda la tienda demo como base.", href: "/demo", link: "Ir a Cuenta demo" };
  return null;
}
