export interface Faq {
  question: string;
  answer: string;
}

export const FAQS: Faq[] = [
  {
    question: "¿Qué es ModaFlow?",
    answer:
      "Es un sistema para tiendas de ropa: registras tus prendas con una foto, controlas tu inventario, vendes desde el celular y compartes un catálogo online con tus clientes.",
  },
  {
    question: "¿Cuánto cuesta empezar?",
    answer:
      "Nada. Al crear tu cuenta tienes una prueba gratuita de 14 días con todas las funciones principales, sin tarjeta. Después eliges el plan que te convenga.",
  },
  {
    question: "¿Qué son los escaneos con IA?",
    answer:
      "Tomas una foto de la prenda y la inteligencia artificial completa el nombre, la categoría, los colores y la descripción. Cada plan incluye una cantidad de escaneos; si se te acaban, puedes registrar las prendas manualmente.",
  },
  {
    question: "¿Cómo pago mi plan?",
    answer:
      "Con QR bancario o transferencia. Desde Suscripción eliges el plan, pagas el monto exacto y subes la foto del comprobante. Nuestro equipo lo revisa y activa tu plan.",
  },
  {
    question: "¿Puedo cambiar de plan?",
    answer:
      "Sí. Si subes de plan pagas solo la diferencia por los días que te quedan y mantienes tu fecha de vencimiento. Si bajas de plan, el cambio se aplica cuando vence el plan actual.",
  },
  {
    question: "¿Qué pasa si no renuevo?",
    answer:
      "Tu cuenta queda en modo de solo lectura: puedes ver tus datos pero no registrar operaciones nuevas. No borramos tu información automáticamente y puedes renovar cuando quieras.",
  },
  {
    question: "¿Necesito instalar algo?",
    answer:
      "No. ModaFlow funciona desde el navegador del celular o la computadora. Si quieres, puedes agregarlo a la pantalla de inicio de tu celular como una aplicación.",
  },
  {
    question: "¿Mis datos están seguros?",
    answer:
      "Sí. Tu información viaja cifrada, cada tienda solo ve sus propios datos y hacemos copias de seguridad periódicas. Puedes leer más en nuestra política de privacidad y seguridad.",
  },
];
