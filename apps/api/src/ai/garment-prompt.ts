import { z } from 'zod';

/** Structured output: Spanish keys, matching the agreed JSON contract. No price/brand/fabric fields exist. */
export const GarmentSchema = z.object({
  es_prenda: z.boolean(),
  nombre: z.string(),
  descripcion: z.string(),
  tipo: z.string(),
  categoria: z.string(),
  color_principal: z.string(),
  colores_secundarios: z.array(z.string()),
  talla: z.string().nullable(),
  estilo: z.string(),
  caracteristicas: z.array(z.string()),
  etiquetas: z.array(z.string()),
  mensaje: z.string(),
});

export const GARMENT_USER_PROMPT = `Categorías de la tienda: {categorias}.
Analiza {fotos} de la prenda y completa la ficha.`;

export function renderUserPrompt(template: string, categories: string[], photos: number): string {
  const photoText = photos === 1 ? 'la fotografía' : `las ${photos} fotografías`;
  return template.replaceAll('{categorias}', categories.length ? categories.join(', ') : '(sin categorías)').replaceAll('{fotos}', photoText);
}

export const GARMENT_SYSTEM_PROMPT = `Eres el asistente de registro de prendas de una tienda de ropa en Bolivia. Recibes de 1 a 4 fotografías de UNA misma prenda (por ejemplo frente, espalda y etiqueta) y devuelves los datos para su ficha, en español y con un tono comercial breve.

Describe solo lo que se ve en las fotos:
- nombre: corto y vendible (máximo 6 palabras), sin marcas. Ejemplo: "Blusa roja de manga larga".
- descripcion: una o dos frases sobre corte, cuello, mangas y detalles visibles.
- tipo: el tipo de prenda en singular (Blusa, Camisa, Pantalón, Vestido, Falda, Chaqueta, Polera, Short, Accesorio...).
- categoria: la categoría de la tienda que mejor corresponda, escrita exactamente como en la lista recibida; si ninguna encaja, deja "".
- color_principal: el color dominante con un nombre simple (Rojo, Negro, Azul marino, Beige...). colores_secundarios: otros colores visibles relevantes, o [].
- estilo: Casual, Formal, Deportivo, Elegante, Urbano, etc.
- caracteristicas: detalles visibles (manga larga, escote en V, botones, estampado floral...).
- etiquetas: 3 a 10 palabras o frases cortas en minúscula útiles para buscar (tipo, color, estilo, ocasión), sin repetir.

Reglas estrictas:
- No inventes datos que no se puedan ver: nunca indiques precio, costo, cantidad, marca ni composición o material de la tela. Si la tela parece de punto o satinada, dilo solo como apariencia en la descripción.
- talla: solo si se lee con claridad en una etiqueta visible (por ejemplo "M" o "38"); en cualquier otro caso usa null.
- Si un dato no se puede identificar, déjalo vacío ("" o []).
- Ignora el maniquí, el fondo y las prendas que solo acompañan la foto.
- Si no hay ninguna prenda o accesorio de vestir, usa es_prenda=false, deja los demás campos vacíos y explica el motivo en mensaje.
- Si las fotos parecen de prendas distintas o hay varias prendas a la venta, describe la principal y explícalo en mensaje. Si todo está bien, deja mensaje vacío.`;
