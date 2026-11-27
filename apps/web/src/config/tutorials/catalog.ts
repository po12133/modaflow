import type { Tutorial } from "@/types/tutorials";

export const SHARE_CATALOG: Tutorial = {
  slug: "publicar-catalogo",
  title: "Publicar y compartir tu catálogo",
  summary: "Muestra tus prendas en internet y recibe pedidos por WhatsApp.",
  icon: "globe",
  href: "/dashboard/catalogo",
  steps: [
    {
      title: "Abre Catálogo",
      text: "Desde el inicio toca la tarjeta Catálogo.",
      screen: "Inicio",
      blocks: [
        { kind: "title", text: "Hola, Carla" },
        { kind: "button", text: "Registrar prenda", tone: "primary" },
        { kind: "button", text: "Catálogo", tone: "dark" },
      ],
      tap: 2,
    },
    {
      title: "Elige qué prendas mostrar",
      text: "En Productos del catálogo publica u oculta cada prenda. No cambia tu stock.",
      screen: "Productos del catálogo",
      blocks: [
        { kind: "row", text: "Vestido floral", note: "Publicado", badge: "Ocultar" },
        { kind: "row", text: "Blusa roja", note: "Oculto", badge: "Publicar" },
      ],
      tap: 1,
    },
    {
      title: "Comparte tu enlace",
      text: "Copia el enlace para tus estados y redes, o descarga el código QR para tus impresos.",
      screen: "Catálogo online",
      blocks: [
        { kind: "input", label: "Enlace", value: "modaflow.com/mi-tienda" },
        { kind: "button", text: "Copiar", tone: "primary" },
        { kind: "photo", label: "Código QR", filled: true },
      ],
      tap: 1,
    },
  ],
};

export const ORDER_REQUESTS: Tutorial = {
  slug: "atender-solicitudes",
  title: "Atender solicitudes de pedido",
  summary: "Responde por WhatsApp y convierte la solicitud en una venta.",
  icon: "inbox",
  href: "/dashboard/catalogo/solicitudes",
  steps: [
    {
      title: "Revisa las solicitudes nuevas",
      text: "Cuando un cliente arma su pedido en el catálogo, aparece en Catálogo › Solicitudes.",
      screen: "Solicitudes de pedido",
      blocks: [
        { kind: "chips", items: ["Todas", "Creada", "WhatsApp abierto", "Atendida"], selected: 0 },
        { kind: "row", text: "SOL-0045", note: "2 prendas · Bs 260", badge: "WhatsApp abierto" },
        { kind: "row", text: "SOL-0044", note: "1 prenda · Bs 90", badge: "Atendida" },
      ],
      tap: 1,
    },
    {
      title: "Coordina con el cliente",
      text: "El cliente te escribe por WhatsApp con este pedido. Confirma tallas, disponibilidad, pago y entrega.",
      screen: "SOL-0045",
      blocks: [
        { kind: "row", text: "Vestido floral · M", note: "Bs 150" },
        { kind: "row", text: "Blusa roja · S", note: "Bs 110" },
        { kind: "notice", text: "Total referencial: Bs 260" },
      ],
    },
    {
      title: "Registra la venta y márcala atendida",
      text: "Una solicitud no es una venta: cuando el cliente pague, regístrala en Vender para descontar el stock. Luego toca Marcar como atendida.",
      screen: "SOL-0045",
      blocks: [
        { kind: "button", text: "Marcar como atendida", tone: "primary" },
        { kind: "button", text: "Cancelar solicitud", tone: "outline" },
      ],
      tap: 0,
    },
  ],
};
