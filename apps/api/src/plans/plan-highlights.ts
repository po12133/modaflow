import type { CatalogAccess, UsagePeriod } from '../generated/prisma/enums.js';

export interface HighlightSource {
  isTrial: boolean;
  maxProducts: number;
  aiAnalysesLimit: number;
  aiAnalysesPeriod: UsagePeriod;
  maxUsers: number;
  maxBranches: number;
  inventoryAndSales: boolean;
  advancedReports: boolean;
  onlineCatalog: CatalogAccess;
  catalogAnalytics: boolean;
}

const count = (n: number) => n.toLocaleString('es-BO');
const plural = (n: number, one: string, many: string) => `${count(n)} ${n === 1 ? one : many}`;

const PERIOD_SUFFIX: Record<UsagePeriod, string> = { TOTAL: ' en total', MONTHLY: '', DAILY: ' al día' };

const CATALOG: Record<CatalogAccess, string | null> = {
  NONE: null,
  TEMPORARY: 'Catálogo online durante la prueba',
  FULL: 'Catálogo online',
};

/** Selling points shown on plan cards, always derived from the plan's limits and features. */
export function planHighlights(p: HighlightSource): string[] {
  const scans = p.aiAnalysesLimit > 0 ? `${plural(p.aiAnalysesLimit, 'escaneo', 'escaneos')} con IA${PERIOD_SUFFIX[p.aiAnalysesPeriod]}` : null;
  return [
    `Hasta ${plural(p.maxProducts, 'producto', 'productos')}`,
    scans,
    p.maxUsers > 1 ? `Hasta ${count(p.maxUsers)} usuarios` : null,
    p.maxBranches > 1 ? `Hasta ${count(p.maxBranches)} sucursales` : null,
    p.inventoryAndSales ? 'Inventario y ventas' : null,
    CATALOG[p.onlineCatalog],
    p.advancedReports ? 'Reportes avanzados, gráficos y exportación' : 'Reportes básicos',
    p.catalogAnalytics ? `Estadísticas de visitas y clics de tu catálogo${p.isTrial ? ' durante la prueba' : ''}` : null,
  ].filter((h): h is string => h !== null);
}
