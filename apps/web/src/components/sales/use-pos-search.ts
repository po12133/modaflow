"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { searchPosProductsAction } from "@/actions/sales";
import type { PosProduct } from "@/types";
import type { PosFilters } from "@/types/pos";

const DEBOUNCE_MS = 300;

export function usePosSearch(initial: PosProduct[]) {
  const [products, setProducts] = useState(initial);
  const [filters, setFilters] = useState<PosFilters>({ search: "", categoryId: null, showOut: false });
  const [loading, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const first = useRef(true);

  const load = useCallback((f: PosFilters) => {
    start(async () => {
      const result = await searchPosProductsAction({ search: f.search, categoryId: f.categoryId ?? undefined, includeOutOfStock: f.showOut });
      if (result.ok) {
        setProducts(result.data.items);
        setError(null);
      } else setError(result.message);
    });
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => load(filters), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [filters, load]);

  return {
    products,
    filters,
    setFilter: <K extends keyof PosFilters>(key: K, value: PosFilters[K]) => setFilters((f) => ({ ...f, [key]: value })),
    loading,
    error,
    reload: () => load(filters),
  };
}
