import { planHighlights, type HighlightSource } from './plan-highlights.js';

const trial: HighlightSource = {
  isTrial: true,
  maxProducts: 300,
  aiAnalysesLimit: 10,
  aiAnalysesPeriod: 'TOTAL',
  maxUsers: 1,
  maxBranches: 1,
  inventoryAndSales: true,
  advancedReports: true,
  onlineCatalog: 'TEMPORARY',
  catalogAnalytics: true,
};

describe('planHighlights', () => {
  it('describes the plan from its configuration', () => {
    expect(planHighlights(trial)).toEqual([
      'Hasta 300 productos',
      '10 escaneos con IA en total',
      'Inventario y ventas',
      'Catálogo online durante la prueba',
      'Reportes avanzados, gráficos y exportación',
      'Estadísticas de visitas y clics de tu catálogo durante la prueba',
    ]);
  });

  it('follows monthly scans, extra users and missing features', () => {
    const basic = {
      ...trial,
      isTrial: false,
      maxProducts: 1500,
      aiAnalysesLimit: 1,
      aiAnalysesPeriod: 'MONTHLY' as const,
      maxUsers: 3,
      advancedReports: false,
    };
    expect(planHighlights({ ...basic, onlineCatalog: 'NONE', catalogAnalytics: false })).toEqual([
      'Hasta 1.500 productos',
      '1 escaneo con IA',
      'Hasta 3 usuarios',
      'Inventario y ventas',
      'Reportes básicos',
    ]);
  });

  it('leaves out scans when the plan has none', () => {
    expect(planHighlights({ ...trial, aiAnalysesLimit: 0 })).not.toContainEqual(expect.stringContaining('escaneo'));
  });
});
