import { z } from "zod";
import { MAX_PHOTOS } from "@/config/products";

const money = z
  .string()
  .trim()
  .transform((v) => v.replace(",", "."))
  .pipe(z.string().regex(/^\d{1,9}(\.\d{1,2})?$/, { error: "Ingresa un precio válido, por ejemplo 69 o 69.50." }));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Máximo ${max} caracteres.` })
    .transform((v) => (v === "" ? null : v));

const variantSchema = z.object({
  size: optionalText(20),
  color: optionalText(40),
  quantity: z
    .number({ error: "Ingresa la cantidad." })
    .int({ error: "La cantidad debe ser un número entero." })
    .min(0, { error: "La cantidad no puede ser negativa." })
    .max(100_000),
});

const productSchema = z.object({
  name: z.string().trim().min(2, { error: "Ingresa el nombre (mínimo 2 caracteres)." }).max(120),
  description: optionalText(500),
  garmentType: optionalText(60),
  color: optionalText(40),
  secondaryColors: z.array(z.string().trim().max(40)).max(5),
  style: optionalText(60),
  brand: optionalText(60),
  categoryId: z.string().uuid().nullable(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20),
  salePrice: money.refine((v) => Number(v) > 0, { error: "El precio de venta debe ser mayor a 0." }),
  purchasePrice: z.union([money, z.literal("").transform(() => null)]),
  sku: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.union([z.literal(""), z.string().regex(/^[A-Z0-9][A-Z0-9._-]{1,47}$/, { error: "Solo letras, números, puntos y guiones." })]))
    .transform((v) => v || undefined),
  lowStockThreshold: z.number().int().min(0).max(10_000),
  imageIds: z.array(z.string().uuid()).max(MAX_PHOTOS, { error: `Hasta ${MAX_PHOTOS} fotos por prenda.` }),
  primaryImageId: z.string().uuid().optional(),
  aiAnalysisId: z.string().uuid().optional(),
});

export const createSchema = productSchema.extend({
  id: z.string().uuid(),
  variants: z.array(variantSchema).min(1, { error: "Agrega al menos una talla o la opción talla única." }).max(50),
});

export const updateSchema = productSchema.extend({
  variantsAdd: z.array(variantSchema).max(50),
});

export type ProductFormInput = z.input<typeof createSchema>;
export type ProductUpdateInput = z.input<typeof updateSchema>;

export const analyzeSchema = z.object({
  imageIds: z
    .array(z.string().uuid())
    .min(1, { error: "Sube al menos una foto." })
    .max(MAX_PHOTOS, { error: `Analiza hasta ${MAX_PHOTOS} fotos.` }),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
});

export type AnalyzeInput = z.input<typeof analyzeSchema>;

export const movementSchema = z
  .object({
    kind: z.enum(["entry", "exit", "adjust_in", "adjust_out"]),
    variantId: z.string().uuid(),
    quantity: z
      .number({ error: "Ingresa la cantidad." })
      .int({ error: "La cantidad debe ser un número entero." })
      .min(1, { error: "La cantidad debe ser mayor a 0." })
      .max(100_000),
    reason: z.string().trim().max(200),
    reference: z.string().trim().max(80),
    idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
  })
  .refine((d) => d.kind === "entry" || d.reason.length >= 3, {
    error: "Indica el motivo (mínimo 3 caracteres).",
    path: ["reason"],
  });

export type MovementInput = z.input<typeof movementSchema>;
