import { describe, expect, it } from "vitest";
import { panelAccess, pathAllowed, restrictedHome } from "./panel-access";

describe("panelAccess", () => {
  it("opens the whole panel to running subscriptions with a store", () => {
    expect(panelAccess("TRIALING", true)).toBe("FULL");
    expect(panelAccess("ACTIVE", true)).toBe("FULL");
  });

  it("sends paid purchases without a store to set it up", () => {
    expect(panelAccess("ACTIVE", false)).toBe("SETUP");
  });

  it("limits unpaid, expired and canceled businesses to billing", () => {
    expect(panelAccess("PENDING_PAYMENT", false)).toBe("BILLING");
    expect(panelAccess("EXPIRED", true)).toBe("BILLING");
    expect(panelAccess("CANCELED", true)).toBe("BILLING");
  });

  it("limits suspended businesses to support", () => {
    expect(panelAccess("SUSPENDED", true)).toBe("SUPPORT");
  });
});

describe("pathAllowed", () => {
  it("lets billing reach plans, payments, support and account", () => {
    expect(pathAllowed("BILLING", "/dashboard/suscripcion")).toBe(true);
    expect(pathAllowed("BILLING", "/dashboard/suscripcion/pago/abc")).toBe(true);
    expect(pathAllowed("BILLING", "/dashboard/cuenta")).toBe(true);
    expect(pathAllowed("BILLING", "/dashboard/soporte")).toBe(true);
  });

  it("blocks business sections outside the full panel", () => {
    expect(pathAllowed("BILLING", "/dashboard")).toBe(false);
    expect(pathAllowed("BILLING", "/dashboard/productos")).toBe(false);
    expect(pathAllowed("BILLING", "/dashboard/suscripcionx")).toBe(false);
    expect(pathAllowed("SUPPORT", "/dashboard/suscripcion")).toBe(false);
  });

  it("allows everything with full access", () => {
    expect(pathAllowed("FULL", "/dashboard/ventas")).toBe(true);
  });
});

describe("restrictedHome", () => {
  it("lands on the first section each access allows", () => {
    expect(restrictedHome("BILLING")).toBe("/dashboard/suscripcion");
    expect(restrictedHome("SUPPORT")).toBe("/dashboard/soporte");
  });
});
