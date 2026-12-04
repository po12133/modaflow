import type { PlanDefinition } from './plan-catalog.js';

export const DEMO_PLAN_CODE = 'demo';
export const DEMO_PERIOD_END = new Date('2100-01-01T00:00:00.000Z');

/** Hidden plan for the public demo shop: Premium features with daily quantities. Never sold. */
export const DEMO_PLAN: PlanDefinition = {
  code: DEMO_PLAN_CODE,
  name: 'Demo',
  tagline: 'Tienda de demostración con las funciones de Premium.',
  priceCents: 0,
  billingPeriod: 'MONTHLY',
  durationDays: null,
  isTrial: false,
  isRecommended: false,
  sortOrder: 99,
  maxProducts: 500,
  aiAnalysesLimit: 10,
  aiAnalysesPeriod: 'DAILY',
  maxUsers: 1,
  maxBranches: 1,
  inventoryAndSales: true,
  advancedReports: true,
  onlineCatalog: 'FULL',
  catalogAnalytics: true,
};
