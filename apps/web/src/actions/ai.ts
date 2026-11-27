"use server";

import { api } from "@/lib/api";
import { analyzeSchema, type AnalyzeInput } from "@/lib/product-schemas";
import type { AiAnalysis } from "@/types";
import { type ActionResult, fail, zodFail } from "./result";

export async function analyzeGarmentAction(input: AnalyzeInput): Promise<ActionResult<AiAnalysis>> {
  const parsed = analyzeSchema.safeParse(input);
  if (!parsed.success) return zodFail(parsed.error);
  try {
    const analysis = await api<AiAnalysis>("/ai/analyze-garment", { method: "POST", body: parsed.data });
    return { ok: true, data: analysis };
  } catch (error) {
    return fail(error);
  }
}
