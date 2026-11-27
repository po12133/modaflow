import { describe, expect, it } from "vitest";
import { buildCodeBody } from "./code-form";

const PLAN = "0b8c7a52-8f3e-4c55-9a51-2f6a7d1e9c10";
const OTHER = "1c9d8b63-9f4e-4d66-8b62-3a7b8e2f0d21";

function form(fields: Record<string, string | string[]>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) for (const item of [v].flat()) f.append(k, item);
  return f;
}

describe("buildCodeBody", () => {
  it("builds a discount code for several plans", () => {
    const r = buildCodeBody(form({ type: "DISCOUNT", code: "verano26", kind: "AMOUNT", value: "10", planIds: [PLAN, OTHER, "x"], maxPayments: "2" }));
    expect(r.ok && r.body).toMatchObject({ type: "DISCOUNT", code: "VERANO26", kind: "AMOUNT", value: 1000, planIds: [PLAN, OTHER], maxPayments: 2 });
  });

  it("adds the commission only when it is turned on", () => {
    const base = { type: "DISCOUNT", code: "ANA10", kind: "PERCENT", value: "10" };
    expect(buildCodeBody(form(base))).toMatchObject({ ok: true, body: { commissionPercent: null, commissionPayee: null } });
    const on = buildCodeBody(form({ ...base, commissionEnabled: "on", commissionPercent: "15", commissionPayee: " @ana.moda " }));
    expect(on.ok && on.body).toMatchObject({ commissionPercent: 15, commissionPayee: "@ana.moda" });
    expect(buildCodeBody(form({ ...base, commissionEnabled: "on", commissionPercent: "0", commissionPayee: "@ana" })).ok).toBe(false);
  });

  it("builds free-days and free-plan codes", () => {
    expect(buildCodeBody(form({ type: "FREE_DAYS", code: "DIAS15", giftAmount: "15" }))).toMatchObject({ ok: true, body: { giftDays: 15, planIds: [] } });
    const plan = buildCodeBody(form({ type: "FREE_PLAN", code: "PROMES", giftPlanId: PLAN, giftAmount: "1", giftUnit: "months" }));
    expect(plan.ok && plan.body).toMatchObject({ giftPlanId: PLAN, giftMonths: 1 });
  });

  it("rejects missing gift data", () => {
    expect(buildCodeBody(form({ type: "FREE_PLAN", code: "PROMES", giftAmount: "1" })).ok).toBe(false);
    expect(buildCodeBody(form({ type: "FREE_DAYS", code: "DIAS", giftAmount: "0" })).ok).toBe(false);
    expect(buildCodeBody(form({ type: "OTRO", code: "X1X" })).ok).toBe(false);
  });
});
