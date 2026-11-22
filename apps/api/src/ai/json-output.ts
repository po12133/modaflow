import { z } from 'zod';

export function jsonInstruction(schema: z.ZodType): string {
  return `Responde únicamente con un objeto JSON válido que cumpla este JSON Schema, sin texto antes ni después y sin bloques de código:\n${JSON.stringify(z.toJSONSchema(schema))}`;
}

export function extractJsonObject(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}
