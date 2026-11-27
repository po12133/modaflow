"use client";

import { useRef, useState, useTransition } from "react";
import { analyzeGarmentAction } from "@/actions/ai";
import { MAX_PHOTOS } from "@/config/products";
import { suggestionNote } from "@/lib/product-form";
import type { AiUsage, GarmentSuggestion } from "@/types";
import type { AiNote } from "@/types/product-form";

export function useGarmentAnalysis(initialUsage: AiUsage | null, onSuggestion: (s: GarmentSuggestion) => void) {
  const [usage, setUsage] = useState(initialUsage);
  const [analyzing, start] = useTransition();
  const [note, setNote] = useState<AiNote | null>(null);
  const [analysisId, setAnalysisId] = useState<string | undefined>();
  const keys = useRef(new Map<string, string>());

  function keyFor(imageIds: string[]): string {
    const setKey = imageIds.join(",");
    let key = keys.current.get(setKey);
    if (!key) {
      key = crypto.randomUUID().replace(/-/g, "");
      keys.current.set(setKey, key);
    }
    return key;
  }

  function analyze(photoIds: string[]) {
    const imageIds = photoIds.slice(0, MAX_PHOTOS);
    setNote(null);
    start(async () => {
      const result = await analyzeGarmentAction({ imageIds, idempotencyKey: keyFor(imageIds) });
      if (!result.ok) {
        setNote({ tone: "error", text: result.message });
        if (result.code === "PLAN_LIMIT_REACHED" && usage) setUsage({ ...usage, remaining: 0 });
        return;
      }
      if (usage) setUsage({ ...usage, ...result.data.usage });
      setAnalysisId(result.data.id);
      const suggestion = result.data.suggestion;
      if (!suggestion) return;
      setNote(suggestionNote(suggestion));
      if (suggestion.isGarment) onSuggestion(suggestion);
    });
  }

  return { usage, analyzing, note, analysisId, analyze };
}
