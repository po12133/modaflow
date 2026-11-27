import type { Tutorial } from "@/types/tutorials";

export const READ_REPORTS: Tutorial = {
  slug: "ver-reportes",
  title: "Ver cómo va tu negocio",
  summary: "Ventas, ganancias y stock en reportes claros.",
  icon: "chart",
  href: "/dashboard/reportes",
  steps: [
    {
      title: "Abre Reportes",
      text: "Toca Reportes en la barra de abajo.",
      screen: "Reportes",
      blocks: [
        { kind: "chips", items: ["Hoy", "Esta semana", "Este mes"], selected: 2 },
        { kind: "total", label: "Ventas del mes", value: "Bs 4.850" },
        { kind: "row", text: "Ventas", note: "Historial y métodos de pago" },
        { kind: "row", text: "Productos", note: "Lo más vendido" },
      ],
      tap: 0,
    },
    {
      title: "Entra al detalle",
      text: "Cada reporte se puede filtrar y, según tu plan, exportar a Excel o PDF.",
      screen: "Reporte de ventas",
      blocks: [
        { kind: "row", text: "Venta 0012", note: "QR · Bs 135" },
        { kind: "row", text: "Venta 0011", note: "Efectivo · Bs 90" },
        { kind: "button", text: "Excel", tone: "outline" },
        { kind: "button", text: "PDF", tone: "outline" },
      ],
      tap: 2,
    },
  ],
};

export const PAY_PLAN: Tutorial = {
  slug: "pagar-plan",
  title: "Pagar o renovar tu plan",
  summary: "Paga por QR o transferencia y sube tu comprobante.",
  icon: "card",
  href: "/dashboard/suscripcion",
  steps: [
    {
      title: "Elige tu plan",
      text: "En Suscripción toca Pagar en el plan que quieres.",
      screen: "Suscripción",
      blocks: [
        { kind: "row", text: "Básico", note: "Bs 30 / mes" },
        { kind: "row", text: "Pro", note: "Bs 69 / mes", badge: "Recomendado" },
        { kind: "button", text: "Pagar plan Pro", tone: "primary" },
      ],
      tap: 2,
    },
    {
      title: "Paga y sube el comprobante",
      text: "Paga con el QR o la cuenta que te mostramos y sube una foto o captura del comprobante.",
      screen: "Pago del plan Pro",
      blocks: [
        { kind: "photo", label: "QR de pago", filled: true },
        { kind: "button", text: "Subir comprobante", tone: "primary" },
      ],
      tap: 1,
    },
    {
      title: "Espera la confirmación",
      text: "El equipo de ModaFlow revisa tu pago y activa el plan. Te avisamos por notificación y correo.",
      screen: "Pago del plan Pro",
      blocks: [
        { kind: "notice", text: "Tu comprobante está en revisión." },
        { kind: "row", text: "Historial de pagos", note: "Revisa el estado cuando quieras" },
      ],
      tap: 1,
    },
  ],
};
