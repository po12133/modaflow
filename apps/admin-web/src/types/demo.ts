export type DemoMode = "PREPARING" | "LIVE";

export interface DemoStatus {
  tenantId: string;
  name: string;
  mode: DemoMode;
  owner: { id: string; email: string; name: string } | null;
  products: number;
  sales: number;
  base: { savedAt: string; savedByEmail: string; restoredAt: string | null; files: number } | null;
}

export interface DemoView {
  demo: DemoStatus | null;
}
