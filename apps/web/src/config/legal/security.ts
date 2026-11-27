import type { LegalDocument } from "./types";

export const SECURITY_POLICY: LegalDocument = {
  title: "Política de privacidad y seguridad",
  intro:
    "En ModaFlow cuidamos la información de tu negocio y la de tus clientes. Aquí explicamos qué datos guardamos, para qué los usamos y cómo los protegemos.",
  sections: [
    {
      title: "1. Datos que guardamos",
      paragraphs: [
        "De tu cuenta: nombre, correo, número de WhatsApp y contraseña (guardada cifrada, nunca en texto).",
        "De tu negocio: nombre de la tienda, productos, fotos, inventario, ventas, boletas y la configuración de tu catálogo.",
        "De tus pagos a ModaFlow: plan, montos y la imagen del comprobante que subes.",
        "Datos técnicos mínimos para la seguridad, como la dirección IP y el navegador de cada inicio de sesión.",
        "De las visitas a los catálogos: qué páginas y prendas se vieron, los clics a WhatsApp, desde qué sitio llegaron y el tipo de dispositivo, siempre de forma anónima. No guardamos la IP ni datos personales de quien visita.",
      ],
    },
    {
      title: "2. Para qué los usamos",
      paragraphs: [
        "Para darte el servicio, verificar tus pagos, enviarte avisos sobre tu cuenta y atender tus consultas.",
        "Las fotos que escaneas con IA se envían a un proveedor de inteligencia artificial solo para generar la descripción de la prenda.",
        "No vendemos tus datos ni los de tus clientes a terceros.",
      ],
    },
    {
      title: "3. Cómo protegemos tu información",
      paragraphs: [
        "Toda la comunicación con ModaFlow viaja cifrada (HTTPS).",
        "Cada tienda solo puede ver sus propios datos, y el equipo de ModaFlow usa un acceso separado y con permisos limitados.",
        "Las sesiones usan cookies seguras, las cuentas se bloquean temporalmente ante intentos repetidos de acceso y el equipo de ModaFlow entra a un panel separado con permisos limitados.",
        "Hacemos copias de seguridad periódicas y registramos las acciones administrativas para poder revisarlas.",
      ],
    },
    {
      title: "4. Con quién compartimos datos",
      paragraphs: [
        "Solo con los proveedores que necesitamos para operar: alojamiento y almacenamiento de archivos, envío de correos, notificaciones y análisis de imágenes con IA. Ellos solo pueden usar los datos para prestarnos ese servicio.",
        "También podemos entregar información si una autoridad competente lo exige conforme a la ley.",
      ],
    },
    {
      title: "5. Catálogo online",
      paragraphs: [
        "Lo que publicas en tu catálogo (nombre de la tienda, productos, fotos, precios y medios de contacto) es visible para cualquier persona con el enlace. Tú decides qué se muestra.",
      ],
    },
    {
      title: "6. Tus derechos",
      paragraphs: [
        "Puedes consultar y corregir tus datos desde tu cuenta, y pedirnos una copia o su eliminación escribiéndonos desde la página de contacto.",
        "Si tu plan vence, conservamos tus datos por el tiempo indicado en tu cuenta para que puedas volver; no los borramos automáticamente.",
      ],
    },
    {
      title: "7. Cookies",
      paragraphs: [
        "Usamos cookies necesarias para mantener tu sesión iniciada y recordar tus preferencias. En los catálogos guardamos en el navegador del visitante un identificador anónimo para contar visitas únicas. No usamos cookies de publicidad ni de terceros.",
      ],
    },
    {
      title: "8. Cambios y contacto",
      paragraphs: [
        "Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha.",
        "Para cualquier consulta sobre tus datos o para reportar un problema de seguridad, escríbenos desde la página de contacto.",
      ],
    },
  ],
};
