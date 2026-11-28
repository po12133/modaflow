export interface ProductFields {
  name: string;
  salePrice: string;
  purchasePrice: string;
  categoryId: string;
  garmentType: string;
  color: string;
  secondaryColors: string;
  style: string;
  brand: string;
  description: string;
  tags: string[];
  sku: string;
  lowStockThreshold: number;
}

export type SetField = <K extends keyof ProductFields>(key: K, value: ProductFields[K]) => void;

export type FieldErrors = Record<string, string[] | undefined>;

export interface AiNote {
  tone: "ok" | "warn" | "error";
  text: string;
}
