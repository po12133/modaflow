import type { Tutorial } from "@/types/tutorials";

export const REGISTER_GARMENT: Tutorial = {
  slug: "registrar-prenda",
  title: "Registrar una prenda con IA",
  summary: "Toma una foto y deja que la IA complete los datos por ti.",
  icon: "camera",
  href: "/dashboard/productos/nuevo",
  steps: [
    {
      title: "Abre Registrar prenda",
      text: "Desde el inicio toca la tarjeta Registrar prenda, o el botón de la cámara en la barra de abajo.",
      screen: "Inicio",
      blocks: [
        { kind: "title", text: "Hola, Carla" },
        { kind: "button", text: "Registrar prenda", tone: "primary" },
        { kind: "button", text: "Catálogo", tone: "dark" },
        { kind: "row", text: "Inventario", note: "12 productos" },
      ],
      tap: 1,
    },
    {
      title: "Toma la foto de la prenda",
      text: "Usa buena luz y un fondo liso. Puedes subir hasta 3 fotos; la primera será la principal.",
      screen: "Nueva prenda",
      blocks: [
        { kind: "photo", label: "Tomar foto" },
        { kind: "photo", label: "Galería" },
        { kind: "notice", text: "Consejo: la prenda completa y bien iluminada." },
      ],
      tap: 0,
    },
    {
      title: "Analiza con IA",
      text: "Toca Analizar con IA. En segundos sugiere nombre, tipo de prenda, color y categoría.",
      screen: "Nueva prenda",
      blocks: [
        { kind: "photo", label: "Foto lista", filled: true },
        { kind: "button", text: "Analizar con IA", tone: "primary" },
        { kind: "input", label: "Nombre", value: "Blusa roja de manga larga" },
        { kind: "input", label: "Color", value: "Rojo" },
      ],
      tap: 1,
    },
    {
      title: "Revisa precio, tallas y stock",
      text: "Corrige lo que haga falta, escribe el precio de venta y agrega las tallas con su cantidad.",
      screen: "Nueva prenda",
      blocks: [
        { kind: "input", label: "Precio de venta (Bs)", value: "120" },
        { kind: "chips", items: ["S · 2", "M · 3", "L · 1"], selected: 1 },
        { kind: "button", text: "Guardar prenda", tone: "primary" },
      ],
      tap: 2,
    },
  ],
};

export const ADJUST_STOCK: Tutorial = {
  slug: "ajustar-stock",
  title: "Registrar entradas y ajustes de stock",
  summary: "Suma mercadería nueva o corrige el stock después de un conteo.",
  icon: "boxes",
  href: "/dashboard/productos",
  steps: [
    {
      title: "Busca la prenda",
      text: "En Inventario busca por nombre, código, color o talla y abre la prenda.",
      screen: "Inventario",
      blocks: [
        { kind: "input", label: "Buscar", value: "blusa roja" },
        { kind: "row", text: "Blusa roja de manga larga", note: "Bs 120", badge: "6 u." },
        { kind: "row", text: "Blusa blanca básica", note: "Bs 90", badge: "Stock bajo" },
      ],
      tap: 1,
    },
    {
      title: "Toca Movimiento de stock",
      text: "Elige Entrada si llegó mercadería, o Ajuste + / Ajuste − si corriges después de contar.",
      screen: "Movimiento de stock",
      blocks: [
        { kind: "chips", items: ["Entrada", "Ajuste +", "Ajuste −"], selected: 0 },
        { kind: "input", label: "Talla / color", value: "M · Rojo" },
        { kind: "input", label: "Cantidad", value: "5" },
      ],
      tap: 0,
    },
    {
      title: "Registra el movimiento",
      text: "Agrega un motivo si quieres. Queda en el historial con tu nombre y la fecha.",
      screen: "Movimiento de stock",
      blocks: [
        { kind: "input", label: "Motivo (opcional)", value: "Llegó mercadería" },
        { kind: "button", text: "Registrar movimiento", tone: "primary" },
      ],
      tap: 1,
    },
  ],
};
