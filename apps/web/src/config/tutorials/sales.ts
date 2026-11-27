import type { Tutorial } from "@/types/tutorials";

export const MAKE_SALE: Tutorial = {
  slug: "hacer-una-venta",
  title: "Hacer una venta",
  summary: "Cobra, descuenta el stock y entrega la boleta en segundos.",
  icon: "cart",
  href: "/dashboard/ventas/nueva",
  steps: [
    {
      title: "Abre Vender",
      text: "Toca Vender en la barra de abajo o en los accesos rápidos del inicio.",
      screen: "Inicio",
      blocks: [
        { kind: "title", text: "Hola, Carla" },
        { kind: "row", text: "Inventario", note: "12 productos" },
        { kind: "row", text: "Vender", note: "Cobra y entrega la boleta" },
      ],
      tap: 2,
    },
    {
      title: "Agrega las prendas",
      text: "Busca la prenda y toca la talla y color que se lleva. Usa + y − para cambiar la cantidad.",
      screen: "Nueva venta",
      blocks: [
        { kind: "input", label: "Buscar prenda, código, color, talla…", value: "vestido" },
        { kind: "row", text: "Vestido floral", note: "M · Azul", badge: "+ Agregar" },
        { kind: "row", text: "Vestido negro", note: "S · Negro", badge: "+ Agregar" },
      ],
      tap: 1,
    },
    {
      title: "Aplica un descuento si quieres",
      text: "Puedes descontar por prenda o un descuento general. El total se actualiza solo.",
      screen: "Venta actual",
      blocks: [
        { kind: "row", text: "Vestido floral · M", note: "1 × Bs 150" },
        { kind: "chips", items: ["Sin descuento", "10%", "Bs 20"], selected: 1 },
        { kind: "total", label: "Total", value: "Bs 135" },
        { kind: "button", text: "Finalizar venta", tone: "primary" },
      ],
      tap: 3,
    },
    {
      title: "Confirma el pago",
      text: "Elige el método de pago. Verifica que el dinero llegó y marca la confirmación.",
      screen: "Confirmar venta",
      blocks: [
        { kind: "chips", items: ["Efectivo", "QR", "Transferencia"], selected: 1 },
        { kind: "notice", text: "Confirmo que recibí el pago de Bs 135." },
        { kind: "button", text: "Confirmar venta · Bs 135", tone: "primary" },
      ],
      tap: 2,
    },
    {
      title: "Entrega la boleta",
      text: "La venta se registra y el stock baja solo. Envía la boleta por WhatsApp, descárgala o imprímela.",
      screen: "Boleta",
      blocks: [
        { kind: "title", text: "Venta 0012", note: "Pagada con QR" },
        { kind: "button", text: "Compartir por WhatsApp", tone: "primary" },
        { kind: "button", text: "Descargar PDF", tone: "outline" },
        { kind: "button", text: "Imprimir", tone: "outline" },
      ],
      tap: 1,
    },
  ],
};
